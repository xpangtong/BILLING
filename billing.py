"""
Simple billing module for demonstration purposes.
"""

def calculate_total(items):
    """
    Calculate total price from a list of items.
    
    Args:
        items: List of dictionaries with 'price' and 'quantity' keys
    
    Returns:
        Total price as float
    """
    if not items:
        return 0.0
    
    total = 0.0
    for item in items:
        price = item.get('price', 0)
        quantity = item.get('quantity', 1)
        total += price * quantity
    
    return total


def apply_discount(total, discount_percent):
    """
    Apply discount to total amount.
    
    Args:
        total: Original total amount
        discount_percent: Discount percentage (0-100)
    
    Returns:
        Discounted total as float
    """
    if discount_percent < 0 or discount_percent > 100:
        raise ValueError("Discount percent must be between 0 and 100")
    
    discount_amount = total * (discount_percent / 100)
    return total - discount_amount


def format_currency(amount, currency="USD"):
    """
    Format amount as currency string.
    
    Args:
        amount: Amount to format
        currency: Currency symbol (default: USD)
    
    Returns:
        Formatted currency string
    """
    symbols = {
        "USD": "$",
        "EUR": "€",
        "GBP": "£",
        "IDR": "Rp"
    }
    symbol = symbols.get(currency, "$")
    return f"{symbol}{amount:,.2f}"
