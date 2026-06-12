"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { getPublishedExamForToday, getSubmission, createSubmission, Exam } from "@/lib/firebase/firestore";
import { calculateScore, formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, Send, ChevronLeft, ChevronRight, AlertTriangle } from "lucide-react";

type AnswerData = { selectedOptions: string[]; essayText: string };

export default function TakeExamPage() {
  const { user, userProfile } = useAuth();
  const router = useRouter();
  const [exam, setExam] = useState<Exam | null>(null);
  const [submission, setSubmission] = useState<unknown>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerData>>({});

  useEffect(() => {
    if (!user || !userProfile) return;
    const load = async () => {
      try {
        const todayExam = await getPublishedExamForToday();
        if (todayExam) {
          const sub = await getSubmission(todayExam.id, user.uid);
          if (sub) {
            setSubmission(sub);
          } else {
            setExam(todayExam);
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user, userProfile]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
    );
  }

  if (submission) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 rounded-full bg-green-100 p-4">
          <BookOpen className="h-10 w-10 text-green-600" />
        </div>
        <h2 className="text-xl font-bold text-secondary">Bạn đã hoàn thành bài thi!</h2>
        <p className="mt-2 text-muted-foreground">Bạn không thể làm lại bài thi đã nộp.</p>
        <Button className="mt-6" onClick={() => router.push("/dashboard/result")}>
          Xem kết quả
        </Button>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="mb-4 rounded-full bg-muted p-4">
          <BookOpen className="h-10 w-10 text-muted-foreground" />
        </div>
        <h2 className="text-xl font-bold text-secondary">Không có bài thi hôm nay</h2>
        <p className="mt-2 text-muted-foreground">Vui lòng quay lại vào ngày có bài thi được công bố.</p>
        <Button className="mt-6" onClick={() => router.push("/dashboard")}>
          Quay lại trang chủ
        </Button>
      </div>
    );
  }

  const questions = exam.questions;
  const currentQ = questions[currentIndex];
  const totalQuestions = questions.length;

  const setAnswer = (questionId: string, data: AnswerData) => {
    setAnswers((prev) => ({ ...prev, [questionId]: data }));
  };

  const toggleOption = (questionId: string, optionValue: string) => {
    const current = answers[questionId]?.selectedOptions ?? [];
    const updated = current.includes(optionValue)
      ? current.filter((v) => v !== optionValue)
      : [...current, optionValue];
    setAnswer(questionId, { selectedOptions: updated, essayText: answers[questionId]?.essayText ?? "" });
  };

  const handleSubmit = async () => {
    if (!user || !userProfile) return;
    setSubmitting(true);
    try {
      const { score, totalMultiChoice } = calculateScore(answers, questions);
      await createSubmission({
        examId: exam.id,
        examTitle: exam.title,
        userId: user.uid,
        userEmail: user.email ?? "",
        userFullName: userProfile.fullName,
        departmentId: userProfile.departmentId,
        departmentName: userProfile.departmentName,
        answers,
        score,
        totalMultiChoice,
      });
      router.push(`/dashboard/result?examId=${exam.id}`);
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const answeredCount = Object.keys(answers).filter((qId) => {
    const a = answers[qId];
    return a && (a.selectedOptions.length > 0 || a.essayText.trim().length > 0);
  }).length;

  const progressPercent = (answeredCount / totalQuestions) * 100;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary">{exam.title}</h1>
          <p className="text-sm text-muted-foreground">
            Ngày {formatDate(exam.dateString)} — Câu {currentIndex + 1} / {totalQuestions}
          </p>
        </div>
        <Badge className="text-sm">
          Đã trả lời: {answeredCount}/{totalQuestions}
        </Badge>
      </div>

      <Progress value={progressPercent} className="h-2" />

      <Card className="min-h-[400px]">
        <CardHeader>
          <div className="flex items-start justify-between">
            <CardTitle className="text-lg">
              Câu {currentIndex + 1}. {currentQ.content}
            </CardTitle>
            <Badge variant={currentQ.type === "checkbox" ? "default" : "secondary"}>
              {currentQ.type === "checkbox" ? "Trắc nghiệm" : "Tự luận"}
            </Badge>
          </div>
          {currentQ.type === "checkbox" && (
            <p className="text-xs text-muted-foreground mt-1">
              (Chọn tất cả các đáp án đúng — có thể chọn nhiều hơn 1)
            </p>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          {currentQ.type === "checkbox" && currentQ.options.map((option, idx) => {
            const isChecked = answers[currentQ.questionId]?.selectedOptions?.includes(String(idx)) ?? false;
            return (
              <div
                key={idx}
                className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                  isChecked ? "border-primary bg-primary/5" : "hover:border-primary/50"
                }`}
                onClick={() => toggleOption(currentQ.questionId, String(idx))}
              >
                <Checkbox
                  checked={isChecked}
                  onCheckedChange={() => toggleOption(currentQ.questionId, String(idx))}
                  id={`option-${idx}`}
                />
                <Label htmlFor={`option-${idx}`} className="cursor-pointer flex-1">
                  {option.label}
                </Label>
              </div>
            );
          })}

          {currentQ.type === "essay" && (
            <Textarea
              placeholder="Nhập câu trả lời tự luận của bạn..."
              value={answers[currentQ.questionId]?.essayText ?? ""}
              onChange={(e) =>
                setAnswer(currentQ.questionId, {
                  selectedOptions: answers[currentQ.questionId]?.selectedOptions ?? [],
                  essayText: e.target.value,
                })
              }
              className="min-h-[200px]"
            />
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
          disabled={currentIndex === 0}
        >
          <ChevronLeft className="h-4 w-4 mr-1" />
          Câu trước
        </Button>

        <div className="flex gap-2 flex-wrap justify-center">
          {questions.map((_, idx) => {
            const q = questions[idx];
            const isAnswered =
              (answers[q.questionId]?.selectedOptions?.length ?? 0) > 0 ||
              (answers[q.questionId]?.essayText?.trim().length ?? 0) > 0;
            return (
              <button
                key={idx}
                onClick={() => setCurrentIndex(idx)}
                className={`h-8 w-8 rounded-md text-xs font-medium transition-colors ${
                  idx === currentIndex
                    ? "bg-primary text-white"
                    : isAnswered
                    ? "bg-secondary/20 text-secondary"
                    : "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>

        {currentIndex < totalQuestions - 1 ? (
          <Button
            variant="outline"
            onClick={() => setCurrentIndex((i) => Math.min(totalQuestions - 1, i + 1))}
          >
            Câu sau
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        ) : (
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button>
                <Send className="h-4 w-4 mr-1" />
                Nộp bài
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Xác nhận nộp bài?</AlertDialogTitle>
                <AlertDialogDescription>
                  Bạn đã trả lời {answeredCount}/{totalQuestions} câu. Sau khi nộp bạn không thể thay đổi câu trả lời.
                  {answeredCount < totalQuestions && (
                    <span className="mt-2 flex items-center gap-1 text-destructive">
                      <AlertTriangle className="h-4 w-4" />
                      Còn {totalQuestions - answeredCount} câu chưa trả lời!
                    </span>
                  )}
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Hủy</AlertDialogCancel>
                <AlertDialogAction onClick={handleSubmit} disabled={submitting}>
                  {submitting ? "Đang nộp..." : "Nộp bài thi"}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        )}
      </div>
    </div>
  );
}
