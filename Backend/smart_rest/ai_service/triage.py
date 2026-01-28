def classify_ticket(description):
    """
    Temporary stub.
    Later replace with GPT-5.2 API call.
    """
    description = description.lower()

    if "salary" in description or "leave" in description:
        return {"queue": 1, "priority": 2}  # HR, Medium
    elif "network" in description or "login" in description:
        return {"queue": 2, "priority": 1}  # IT, High
    elif "clean" in description or "ac" in description:
        return {"queue": 3, "priority": 3}  # Facilities, Low

    return {"queue": 4, "priority": 2}  # Others, Medium