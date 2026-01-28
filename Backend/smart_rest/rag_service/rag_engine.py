# rag_engine.py
from django.conf import settings

from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.vectorstores import FAISS
from langchain_core.documents import Document

# -------------------------------
# Initialize Embeddings and LLM (OpenAI)
# -------------------------------
# Use text-embedding-3-small for efficiency and performance
embedding = OpenAIEmbeddings(
    model="text-embedding-3-small",
    openai_api_key=settings.OPENAI_API_KEY or settings.GOOGLE_API_KEY
)

# Use gpt-4o for high quality answers
llm = ChatOpenAI(
    model="gpt-4o",
    temperature=0.2,
    openai_api_key=settings.OPENAI_API_KEY or settings.GOOGLE_API_KEY
)

# Global cache for vector store
_vectorstore_cache = None

# -------------------------------
# Build FAISS vector store from active KB
# -------------------------------
import os

def build_vector_store():
    global _vectorstore_cache
    
    # Return cached version if available
    if _vectorstore_cache is not None:
        return _vectorstore_cache

    index_path = "faiss_index"

    # Try loading from disk first
    if os.path.exists(index_path):
        try:
            _vectorstore_cache = FAISS.load_local(index_path, embedding, allow_dangerous_deserialization=True)
            print("Loaded vector store from disk.")
            return _vectorstore_cache
        except Exception as e:
            print(f"Failed to load vector store from disk: {e}")

    # Fetch only active KB entries
    from kb.models import KnowledgeBase
    kb_docs = KnowledgeBase.objects.filter(is_active=True)

    # Convert to LangChain Document objects
    docs = [Document(page_content=kb.content) for kb in kb_docs if kb.content]

    if not docs:
        print("No KB documents found.")
        return None  # No KB content available

    try:
        # Create new vector store
        _vectorstore_cache = FAISS.from_documents(docs, embedding)
        # Save to disk
        _vectorstore_cache.save_local(index_path)
        print("Created and saved vector store to disk.")
        return _vectorstore_cache
    except Exception as e:
        print(f"Error creating vector store: {e}")
        # If rate limit hit, try to return None or handle gracefully
        if "429" in str(e):
             return None
        raise e

# -------------------------------
# RAG Search
# -------------------------------
def rag_search(query):
    try:
        vectorstore = build_vector_store()
        
        # -------------------------------------------------------
        # FALLBACK: Optimization for Rate Limits
        # If vector store failed to load (likely due to 429), use Keyword Search
        # -------------------------------------------------------
        if not vectorstore:
            print("Vector store unavailable. Switching to Keyword Search fallback.")
            from kb.models import KnowledgeBase
            from django.db.models import Q
            import operator
            from functools import reduce
            
            # Split query into words
            terms = [t for t in query.split() if len(t) > 2] # Ignore very short words
            
            docs = KnowledgeBase.objects.none()

            if terms:
                # 1. Try to find articles containing ALL terms (AND logic)
                query_objects = [Q(title__icontains=t) | Q(content__icontains=t) for t in terms]
                combined_query = reduce(operator.and_, query_objects)
                docs = KnowledgeBase.objects.filter(combined_query, is_active=True)[:3]

                # 2. If no results, try finding articles containing ANY term (OR logic)
                if not docs.exists():
                     combined_query_or = reduce(operator.or_, query_objects)
                     docs = KnowledgeBase.objects.filter(combined_query_or, is_active=True)[:3]
            else:
                 # Fallback for very short queries or empty terms: Original simple match
                 docs = KnowledgeBase.objects.filter(
                    Q(title__icontains=query) | Q(content__icontains=query),
                    is_active=True
                )[:3]
            
            if not docs.exists():
                return "No helpful information found (Keyword Fallback)."
            
            context = "\n\n".join([f"Title: {d.title}\nContent: {d.content}" for d in docs])
        else:
            # Normal Vector Search
            retriever = vectorstore.as_retriever()
            relevant_docs = retriever.invoke(query)
            context = "\n".join(doc.page_content for doc in relevant_docs)

        # -------------------------------------------------------
        # Verification: If context is empty
        # -------------------------------------------------------
        if not context:
             return "I couldn't find any specific information in the knowledge base."

        prompt = f"""
You are a helpful assistant.
Answer the question using the context below.

Context:
{context}

Question:
{query}
"""
        # Try LLM generation
        try:
            response = llm.invoke(prompt)
            answer = response.content
            
            return answer
        except Exception as e:
            # If LLM also fails (Rate Limit), return the raw context
            print(f"LLM generation failed: {e}")
            return f"**System Note:** AI generation unavailable due to high traffic. Here is the relevant info found:\n\n{context}"

    except Exception as e:
        import traceback
        traceback.print_exc()
        return f"Error during RAG search: {str(e)}"

# -------------------------------
# Ticket Classification (Optional)
# -------------------------------
def classify_ticket(description):
    """
    Return queue and priority based on description using GPT (Gemini).
    Queue: 1=HR, 2=IT, 3=Facilities
    Priority: 1=High, 2=Medium, 3=Low
    """
    prompt = f"""
    You are a helpdesk supervisor. Classify the following ticket description into a Queue and Priority.
    
    Queues:
    1 - HR (Payroll, Leave, Benefits, Hiring)
    2 - IT (Computers, Software, Logins, Internet, Hardware)
    3 - Facilities (Desk, Chair, AC, Lighting, Cleaning)
    
    Priorities:
    1 - High (Urgent, Blocking work, Security issue, Payroll failure)
    2 - Medium (Standard request, Software install, Single user issue)
    3 - Low (Minor, Cosmetic, Information request)
    
    Ticket Description:
    "{description}"
    
    Return ONLY a JSON object: {{"queue": <int>, "priority": <int>, "confidence": <float 0-1>}}
    """
    
    try:
        response = llm.invoke(prompt)
        content = response.content.strip()
        # Cleanup json markdown if present
        if content.startswith("```json"):
            content = content[7:-3].strip()
        
        import json
        data = json.loads(content)
        
        queue = data.get("queue", 4) # Default to 4 (Others) if not found
        priority = data.get("priority", 2)
        return queue, priority
    except Exception as e:
        print(f"Classification failed: {e}")
        return 4, 2 # Default: Others, Medium
