from django.urls import path

from apps.community import portal_views as community

from . import views

app_name = "portal"

student = "students/<int:student_id>/"

urlpatterns = [
    path("me/", views.MeView.as_view(), name="me"),
    path("password/", views.PasswordChangeView.as_view(), name="password"),
    path(f"{student}dashboard/", views.DashboardView.as_view(), name="dashboard"),
    path(f"{student}schedule/", views.ScheduleView.as_view(), name="schedule"),
    path(f"{student}homework/", views.HomeworkListView.as_view(), name="homework"),
    path(f"{student}homework/next/", views.NextHomeworkView.as_view(), name="homework-next"),
    path(f"{student}homework/<int:homework_id>/", views.HomeworkDetailView.as_view(), name="homework-detail"),
    path(f"{student}attendance/", views.AttendanceView.as_view(), name="attendance"),
    path(f"{student}attendance/overview/", views.AttendanceOverviewView.as_view(), name="attendance-overview"),
    path(f"{student}attendance/history/", views.AttendanceHistoryView.as_view(), name="attendance-history"),
    path(f"{student}notifications/", views.NotificationsView.as_view(), name="notifications"),
    path(f"{student}feedback/", views.FeedbackView.as_view(), name="feedback"),
    path(f"{student}payments/", views.PaymentsView.as_view(), name="payments"),
    path(f"{student}payments/transactions/", views.PaymentTransactionsView.as_view(), name="payment-transactions"),
    path(f"{student}payments/documents/", views.PaymentDocumentsView.as_view(), name="payment-documents"),
    path(f"{student}payments/receipts/<int:receipt_id>/", views.ReceiptDetailView.as_view(), name="receipt-detail"),
    path(f"{student}payments/receipts/<int:receipt_id>/pdf/", views.ReceiptPdfView.as_view(), name="receipt-pdf"),
    path(f"{student}achievements/", views.AchievementsView.as_view(), name="achievements"),
    path(f"{student}leaderboard/", views.LeaderboardView.as_view(), name="leaderboard"),
    path(f"{student}reports/monthly/", views.MonthlyReportView.as_view(), name="monthly-report"),
    path(f"{student}reports/monthly/pdf/", views.MonthlyReportPdfView.as_view(), name="monthly-report-pdf"),
    # «Сообщество» (apps.community) — as the selected child.
    path(f"{student}community/", community.FeedView.as_view(), name="community-feed"),
    path(f"{student}community/summary/", community.SummaryView.as_view(), name="community-summary"),
    path(f"{student}community/mine/", community.MineView.as_view(), name="community-mine"),
    path(f"{student}community/posts/<int:post_id>/", community.PostView.as_view(), name="community-post"),
    path(f"{student}community/posts/<int:post_id>/like/", community.LikeView.as_view(), name="community-like"),
    path(f"{student}community/posts/<int:post_id>/comments/", community.CommentsView.as_view(), name="community-comments"),
    path(f"{student}community/posts/<int:post_id>/report/", community.ReportView.as_view(), name="community-report-post"),
    path(f"{student}community/comments/<int:comment_id>/", community.CommentView.as_view(), name="community-comment"),
    path(f"{student}community/comments/<int:comment_id>/report/", community.ReportView.as_view(),
         name="community-report-comment"),
    path(f"{student}community/profiles/<int:other_id>/", community.ProfileView.as_view(), name="community-profile"),
    path(f"{student}community/notifications/", community.NotificationsView.as_view(), name="community-notifications"),
]
