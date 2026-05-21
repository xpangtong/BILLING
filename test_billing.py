"""
Unit tests for billing module.
"""

import unittest
from billing import calculate_total, apply_discount, format_currency


class TestCalculateTotal(unittest.TestCase):
    
    def test_empty_list(self):
        """Test with empty list returns 0"""
        result = calculate_total([])
        self.assertEqual(result, 0.0)
    
    def test_single_item(self):
        """Test with single item"""
        items = [{'price': 10.0, 'quantity': 2}]
        result = calculate_total(items)
        self.assertEqual(result, 20.0)
    
    def test_multiple_items(self):
        """Test with multiple items"""
        items = [
            {'price': 10.0, 'quantity': 2},
            {'price': 5.0, 'quantity': 3},
            {'price': 20.0, 'quantity': 1}
        ]
        result = calculate_total(items)
        self.assertEqual(result, 55.0)
    
    def test_default_quantity(self):
        """Test default quantity of 1 when not specified"""
        items = [{'price': 15.0}]
        result = calculate_total(items)
        self.assertEqual(result, 15.0)
    
    def test_zero_price(self):
        """Test with zero price"""
        items = [{'price': 0, 'quantity': 5}]
        result = calculate_total(items)
        self.assertEqual(result, 0.0)


class TestApplyDiscount(unittest.TestCase):
    
    def test_zero_discount(self):
        """Test with 0% discount"""
        result = apply_discount(100.0, 0)
        self.assertEqual(result, 100.0)
    
    def test_fifty_percent_discount(self):
        """Test with 50% discount"""
        result = apply_discount(100.0, 50)
        self.assertEqual(result, 50.0)
    
    def test_hundred_percent_discount(self):
        """Test with 100% discount"""
        result = apply_discount(100.0, 100)
        self.assertEqual(result, 0.0)
    
    def test_invalid_negative_discount(self):
        """Test that negative discount raises ValueError"""
        with self.assertRaises(ValueError):
            apply_discount(100.0, -10)
    
    def test_invalid_over_hundred_discount(self):
        """Test that discount over 100 raises ValueError"""
        with self.assertRaises(ValueError):
            apply_discount(100.0, 150)


class TestFormatCurrency(unittest.TestCase):
    
    def test_usd_format(self):
        """Test USD currency formatting"""
        result = format_currency(1234.56, "USD")
        self.assertEqual(result, "$1,234.56")
    
    def test_eur_format(self):
        """Test EUR currency formatting"""
        result = format_currency(1234.56, "EUR")
        self.assertEqual(result, "€1,234.56")
    
    def test_gbp_format(self):
        """Test GBP currency formatting"""
        result = format_currency(1234.56, "GBP")
        self.assertEqual(result, "£1,234.56")
    
    def test_idr_format(self):
        """Test IDR currency formatting"""
        result = format_currency(1234.56, "IDR")
        self.assertEqual(result, "Rp1,234.56")
    
    def test_default_currency(self):
        """Test default currency is USD"""
        result = format_currency(100.0)
        self.assertEqual(result, "$100.00")
    
    def test_unknown_currency(self):
        """Test unknown currency defaults to USD"""
        result = format_currency(100.0, "XYZ")
        self.assertEqual(result, "$100.00")


if __name__ == '__main__':
    unittest.main()
