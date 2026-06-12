"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { getPublishedExamForToday, getSubmission, getSubmissionById, Exam, Submission } from "@/lib/firebase/firestore";
import { formatDate, formatDateTime } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle, XCircle, FileText, BookOpen, ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function UserResultPage() {
  const { user, userProfile } = useAuth();
  const searchParams = useSearchParams();
  const examIdParam = searchParams.get("examId");

  const [exam, setExam] = useState<Exam | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    const load = async () => {
      try {
        if (examIdParam) {
          const examData = await getPublishedExamForToday();
          const sub = await getSubmissionById(examIdParam);
          setExam(examData);
          setSubmission(sub);
        } else {
          const todayExam = await getPublishedExamForToday();
          if (todayExam) {
            setExam(todayExam);
            const sub = await getSubmission(todayExam.id, user.uid);
            setSubmission(sub);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, examIdParam]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 rounded-full bg-muted p-4">
          <FileText className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-bold text-secondary">Chưa có kết quả</h2>
        <p className="mt-2 text-sm text-muted-foreground">Bạn chưa hoàn thành bài thi nào.</p>
        <Link href="/dashboard">
          <Button className="mt-6">Về trang chủ</Button>
        </Link>
      </div>
    );
  }

  const scorePercent = submission.totalMultiChoice > 0
    ? Math.round((submission.score / submission.totalMultiChoice) * 100)
    : 0;

  const getScoreColor = (pct: number) => {
    if (pct >= 80) return "text-green-600";
    if (pct >= 60) return "text-yellow-600";
    return "text-destructive";
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/dashboard">
          <Button variant="ghost" size="icon">
            <ArrowLeft className="h-4 w-4" />
          </Button>
        </Link>
        <h1 className="text-2xl font-bold text-secondary">Kết quả bài thi</h1>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1 border-l-4 border-l-primary">
          <CardHeader>
            <CardTitle className="text-lg">Điểm số</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <div className={`text-5xl font-bold ${getScoreColor(scorePercent)}`}>
              {submission.score}/{submission.totalMultiChoice}
            </div>
            <p className={`text-sm font-medium mt-1 ${getScoreColor(scorePercent)}`}>
              {scorePercent}% đúng
            </p>
            <div className="mt-4 space-y-2 text-sm text-muted-foreground">
              <div className="flex justify-between">
                <span>Bài thi:</span>
                <span className="font-medium">{submission.examTitle}</span>
              </div>
              <div className="flex justify-between">
                <span>Ngày thi:</span>
                <span className="font-medium">{formatDate(submission.submittedAt)}</span>
              </div>
              <div className="flex justify-between">
                <span>Giờ nộp:</span>
                <span className="font-medium">{formatDateTime(submission.submittedAt)}</span>
              </div>
              <div className="flex justify-between">
                <span>Khoa:</span>
                <span className="font-medium">{submission.departmentName}</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg">Chi tiết câu hỏi trắc nghiệm</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 max-h-[500px] overflow-y-auto">
            {exam?.questions
              .filter((q) => q.type === "checkbox")
              .map((q, idx) => {
                const userAnswer = submission.answers[q.questionId]?.selectedOptions ?? [];
                const correct = q.correctAnswers;
                const isCorrect =
                  userAnswer.length === correct.length &&
                  userAnswer.every((v) => correct.includes(v));

                return (
                  <div
                    key={q.questionId}
                    className={`rounded-lg border p-3 ${
                      isCorrect ? "border-green-200 bg-green-50" : "border-red-200 bg-red-50"
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      {isCorrect ? (
                        <CheckCircle className="h-5 w-5 text-green-600 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                      )}
                      <div className="flex-1">
                        <p className="text-sm font-medium">
                          Câu {idx + 1}: {q.content}
                        </p>
                        <div className="mt-2 space-y-1">
                          {q.options.map((opt, oIdx) => {
                            const isUserSelected = userAnswer.includes(String(oIdx));
                            const isCorrectOption = correct.includes(String(oIdx));
                            let optClass = "text-muted-foreground";
                            if (isCorrectOption) optClass = "text-green-700 font-medium";
                            else if (isUserSelected) optClass = "text-red-700 line-through";

                            return (
                              <p key={oIdx} className={`text-sm ${optClass}`}>
                                {opt.label}
                                {isCorrectOption && " ✓"}
                                {isUserSelected && !isCorrectOption && " ✗"}
                              </p>
                            );
                          })}
                        </div>
                        {!isCorrect && (
                          <p className="mt-1 text-xs text-green-700 font-medium">
                            Đáp án đúng: {correct.map((c) => q.options[parseInt(c)]?.label).join(", ")}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
          </CardContent>
        </Card>
      </div>

      {exam?.questions.filter((q) => q.type === "essay").length! > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Câu hỏi tự luận
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {exam?.questions
              .filter((q) => q.type === "essay")
              .map((q, idx) => {
                const essayAnswer = submission.answers[q.questionId]?.essayText ?? "";
                return (
                  <div key={q.questionId} className="rounded-lg border p-3">
                    <p className="text-sm font-medium mb-2">
                      Câu {idx + 1}: {q.content}
                    </p>
                    <div className="rounded-md bg-muted/50 p-3 min-h-[80px]">
                      <p className="text-sm whitespace-pre-wrap">
                        {essayAnswer || "(Chưa trả lời)"}
                      </p>
                    </div>
                  </div>
                );
              })}
            <p className="text-xs text-muted-foreground italic">
              Câu tự luận sẽ được chấm điểm bởi quản trị viên.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
