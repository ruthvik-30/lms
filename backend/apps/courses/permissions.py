from rest_framework import permissions


class IsInstructor(permissions.BasePermission):
    """Only instructors can access this view."""
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == 'instructor'


class IsInstructorOrReadOnly(permissions.BasePermission):
    """Instructors can write; authenticated users can read."""
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return request.user.is_authenticated
        return request.user.is_authenticated and request.user.role == 'instructor'


class IsCourseInstructor(permissions.BasePermission):
    """Only the course's own instructor can modify it."""
    def has_object_permission(self, request, view, obj):
        # obj could be Course or Chapter
        course = getattr(obj, 'course', obj)
        return course.instructor == request.user
