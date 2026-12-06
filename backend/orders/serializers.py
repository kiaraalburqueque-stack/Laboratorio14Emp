from django.db import transaction
from rest_framework import serializers

from catalog.models import Product

from .models import Order, OrderItem


class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    subtotal = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ["id", "product", "product_name", "quantity", "unit_price", "subtotal"]


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = ["id", "created_at", "status", "total", "items"]


class OrderLineInputSerializer(serializers.Serializer):
    product = serializers.PrimaryKeyRelatedField(queryset=Product.objects.filter(is_active=True))
    quantity = serializers.IntegerField(min_value=1)


class OrderCreateSerializer(serializers.Serializer):
    """The client sends only lines; the server computes prices, total and stock."""

    items = OrderLineInputSerializer(many=True, allow_empty=False)

    def create(self, validated_data):
        user = self.context["request"].user
        with transaction.atomic():
            order = Order.objects.create(user=user)
            total = 0
            for line in validated_data["items"]:
                # Lock the product row so two simultaneous orders cannot both take the last unit
                product = Product.objects.select_for_update().get(pk=line["product"].pk)
                if product.stock < line["quantity"]:
                    raise serializers.ValidationError(
                        {"detail": f"Stock insuficiente para '{product.name}'. Disponible: {product.stock}."}
                    )
                product.stock -= line["quantity"]
                product.save(update_fields=["stock"])
                OrderItem.objects.create(
                    order=order, product=product, quantity=line["quantity"], unit_price=product.price
                )
                total += product.price * line["quantity"]
            order.total = total
            order.save(update_fields=["total"])
        return order
