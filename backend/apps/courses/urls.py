from django.urls import path
from .views import (
    CourseListView, CourseCreateView, CourseDetailView, MyCoursesView,
    EnrollView, ChapterListCreateView, ChapterDetailView
)

urlpatterns = [
    # Courses
    path('courses/', CourseListView.as_view(), name='course-list'),
    path('courses/create/', CourseCreateView.as_view(), name='course-create'),
    path('courses/mine/', MyCoursesView.as_view(), name='my-courses'),
    path('courses/<int:pk>/', CourseDetailView.as_view(), name='course-detail'),
    path('courses/<int:pk>/enroll/', EnrollView.as_view(), name='course-enroll'),

    # Chapters
    path('courses/<int:course_pk>/chapters/', ChapterListCreateView.as_view(), name='chapter-list'),
    path('courses/<int:course_pk>/chapters/<int:pk>/', ChapterDetailView.as_view(), name='chapter-detail'),
]
