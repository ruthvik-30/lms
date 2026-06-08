from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from django.shortcuts import get_object_or_404

from .models import Course, Chapter, Enrollment
from .serializers import (
    CourseSerializer, CourseCreateSerializer,
    ChapterSerializer, EnrollmentSerializer
)
from .permissions import IsInstructor, IsCourseInstructor


# ──────────────────────────────
#  COURSE VIEWS
# ──────────────────────────────

class CourseListView(generics.ListAPIView):
    """All courses - available to any authenticated user."""
    serializer_class = CourseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Course.objects.all().order_by('-created_at')


class CourseCreateView(generics.CreateAPIView):
    """Create a course - instructors only."""
    serializer_class = CourseCreateSerializer
    permission_classes = [IsInstructor]


class CourseDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Get / update / delete a course."""
    queryset = Course.objects.all()
    permission_classes = [permissions.IsAuthenticated]

    def get_serializer_class(self):
        if self.request.method in ['PUT', 'PATCH']:
            return CourseCreateSerializer
        return CourseSerializer

    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [IsInstructor(), IsCourseInstructor()]
        return [permissions.IsAuthenticated()]


class MyCoursesView(generics.ListAPIView):
    """Instructor: courses I created. Student: courses I enrolled in."""
    serializer_class = CourseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'instructor':
            return Course.objects.filter(instructor=user).order_by('-created_at')
        return user.courses_enrolled.all().order_by('-enrollments__enrolled_at')


# ──────────────────────────────
#  ENROLLMENT
# ──────────────────────────────

class EnrollView(APIView):
    """Student enrolls in a course."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        if request.user.role != 'student':
            return Response(
                {'detail': 'Only students can enroll.'},
                status=status.HTTP_403_FORBIDDEN
            )
        course = get_object_or_404(Course, pk=pk)
        enrollment, created = Enrollment.objects.get_or_create(
            student=request.user, course=course
        )
        if not created:
            return Response(
                {'detail': 'Already enrolled.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        return Response({'detail': 'Enrolled successfully.'}, status=status.HTTP_201_CREATED)

    def delete(self, request, pk):
        course = get_object_or_404(Course, pk=pk)
        deleted, _ = Enrollment.objects.filter(
            student=request.user, course=course
        ).delete()
        if not deleted:
            return Response({'detail': 'Not enrolled.'}, status=status.HTTP_400_BAD_REQUEST)
        return Response({'detail': 'Unenrolled successfully.'}, status=status.HTTP_200_OK)


# ──────────────────────────────
#  CHAPTER VIEWS
# ──────────────────────────────

class ChapterListCreateView(generics.ListCreateAPIView):
    """List chapters for a course; instructors can create."""
    serializer_class = ChapterSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        course = get_object_or_404(Course, pk=self.kwargs['course_pk'])
        user = self.request.user
        # Instructor of the course sees all chapters
        if user.role == 'instructor' and course.instructor == user:
            return Chapter.objects.filter(course=course)
        # Students see only public chapters if enrolled
        is_enrolled = course.students.filter(id=user.id).exists()
        if is_enrolled:
            return Chapter.objects.filter(course=course, is_public=True)
        # Not enrolled: only public chapters visible (preview)
        return Chapter.objects.filter(course=course, is_public=True)

    def perform_create(self, serializer):
        course = get_object_or_404(Course, pk=self.kwargs['course_pk'])
        if course.instructor != self.request.user:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("You are not the instructor of this course.")
        serializer.save(course=course)

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsInstructor()]
        return [permissions.IsAuthenticated()]


class ChapterDetailView(generics.RetrieveUpdateDestroyAPIView):
    """Get / update / delete a chapter."""
    serializer_class = ChapterSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        course = get_object_or_404(Course, pk=self.kwargs['course_pk'])
        chapter = get_object_or_404(Chapter, pk=self.kwargs['pk'], course=course)
        user = self.request.user

        # Instructor of course can see anything
        if user.role == 'instructor' and course.instructor == user:
            return chapter

        # Students can only see public chapters
        if not chapter.is_public:
            from rest_framework.exceptions import PermissionDenied
            raise PermissionDenied("This chapter is private.")

        return chapter

    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [IsInstructor(), IsCourseInstructor()]
        return [permissions.IsAuthenticated()]
