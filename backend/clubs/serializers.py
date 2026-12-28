import json

from rest_framework import serializers

from .models import Club
from .validators import sanitize_plain_text, validate_logo_image, validate_safe_url


class SocialLinksField(serializers.JSONField):
    """Accept social links as JSON or as a JSON string from multipart/form-data."""

    def to_internal_value(self, data):
        if isinstance(data, str):
            try:
                data = json.loads(data)
            except (TypeError, ValueError):
                raise serializers.ValidationError("Must be a valid JSON object.")
        if data in (None, ""):
            return {}
        if not isinstance(data, dict):
            raise serializers.ValidationError("Must be a JSON object.")

        cleaned = {}
        for key, url in data.items():
            safe_key = sanitize_plain_text(str(key)).lower()
            if not safe_key or len(safe_key) > 50:
                raise serializers.ValidationError("Social link keys must be 1–50 characters.")
            if url in (None, ""):
                continue
            if not isinstance(url, str):
                raise serializers.ValidationError(f"URL for '{safe_key}' must be a string.")
            cleaned[safe_key] = validate_safe_url(url)

        return super().to_internal_value(cleaned)


class ManagerBasicSerializer(serializers.Serializer):
    """Read-only nested object for the club manager."""
    id = serializers.IntegerField(read_only=True)
    name = serializers.CharField(read_only=True)
    email = serializers.EmailField(read_only=True)


class ClubBasicSerializer(serializers.ModelSerializer):
    """Lightweight nested representation for club references inside other resources."""

    class Meta:
        model = Club
        fields = ['id', 'name', 'slug', 'category', 'logo']
        read_only_fields = fields


class ClubSerializer(serializers.ModelSerializer):
    manager_details = ManagerBasicSerializer(source='manager', read_only=True)
    # Populated by the queryset annotation to avoid an N+1 COUNT per club.
    member_count = serializers.IntegerField(read_only=True, default=0)
    social_links = SocialLinksField(required=False)

    def validate_name(self, value):
        cleaned = sanitize_plain_text(value)
        if not cleaned:
            raise serializers.ValidationError("Club name cannot be blank.")
        return cleaned

    def validate_description(self, value):
        cleaned = sanitize_plain_text(value, allow_newlines=True)
        if not cleaned:
            raise serializers.ValidationError("Club description cannot be blank.")
        return cleaned

    def validate_website(self, value):
        return validate_safe_url(value)

    def validate_logo(self, value):
        return validate_logo_image(value)

    def update(self, instance, validated_data):
        request = self.context.get('request')
        user = getattr(request, 'user', None)
        # Prevent privilege escalation for non-admins
        if user and getattr(user, 'is_authenticated', False) and user.role != 'ADMIN':
            validated_data.pop('manager', None)
            validated_data.pop('is_published', None)
        return super().update(instance, validated_data)

    class Meta:
        model = Club
        fields = [
            'id', 'name', 'slug', 'description', 'category', 'logo',
            'contact_email', 'website', 'social_links', 'manager',
            'manager_details', 'member_count', 'is_published',
            'created_at', 'updated_at'
        ]
        read_only_fields = [
            'id', 'slug', 'created_at', 'updated_at',
            'member_count', 'manager_details'
        ]
