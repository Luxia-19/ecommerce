from django import forms
from .models import Order


class OrderCreateForm(forms.ModelForm):
    class Meta:
        model = Order
        fields = ["full_name", "email", "phone", "address", "payment_method"]
        widgets = {
            "full_name": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "e.g. Dara Sovann",
                "required": True,
            }),
            "email": forms.EmailInput(attrs={
                "class": "form-control",
                "placeholder": "dara.sovann@example.com",
                "required": True,
            }),
            "phone": forms.TextInput(attrs={
                "class": "form-control",
                "placeholder": "+855 12 345 678",
                "required": True,
            }),
            "address": forms.Textarea(attrs={
                "rows": 3,
                "class": "form-control",
                "placeholder": "Street 271, Sangkat Boeung Tumpun, Khan Mean Chey, Phnom Penh",
                "required": True,
            }),
            "payment_method": forms.RadioSelect(),
        }
