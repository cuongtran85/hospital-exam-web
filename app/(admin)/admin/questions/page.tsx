"use client";

import { useEffect, useState } from "react";
import { getQuestions, createQuestion, updateQuestion, deleteQuestion, Question } from "@/lib/firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { HelpCircle, Plus, Edit, Trash2, Search } from "lucide-react";
import { QuestionInput } from "@/lib/validations";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { questionSchema } from "@/lib/validations";

export default function AdminQuestionsPage() {
  const { toast } = useToast();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [showDialog, setShowDialog] = useState(false);
  const [editTarget, setEditTarget] = useState<Question | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Question | null>(null);
  const [saving, setSaving] = useState(false);

  const { register, handleSubmit, setValue, watch, reset, control, formState: { errors } } = useForm<QuestionInput>({
    resolver: zodResolver(questionSchema),
    defaultValues: { content: "", type: "checkbox", options: [], correctAnswers: [] },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "options" });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const data = await getQuestions();
      setQuestions(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openCreate = () => {
    setEditTarget(null);
    reset({ content: "", type: "checkbox", options: [], correctAnswers: [] });
    setShowDialog(true);
  };

  const openEdit = (q: Question) => {
    setEditTarget(q);
    reset({
      content: q.content,
      type: q.type,
      options: q.options,
      correctAnswers: q.correctAnswers,
    });
    setShowDialog(true);
  };

  const onSubmit = async (data: QuestionInput) => {
    setSaving(true);
    try {
      if (editTarget) {
        await updateQuestion(editTarget.id, {
          content: data.content,
          type: data.type,
          options: data.options ?? [],
          correctAnswers: data.correctAnswers,
        });
        toast({ title: "Đã cập nhật câu hỏi" });
      } else {
        await createQuestion({
          content: data.content,
          type: data.type,
          options: data.options ?? [],
          correctAnswers: data.correctAnswers,
          createdBy: "",
        });
        toast({ title: "Đã tạo câu hỏi" });
      }
      setShowDialog(false);
      loadData();
    } catch (err) {
      toast({ title: "Lỗi", description: "Không thể lưu câu hỏi.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  };

  const onDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteQuestion(deleteTarget.id);
      toast({ title: "Đã xóa câu hỏi" });
      setDeleteTarget(null);
      loadData();
    } catch (err) {
      toast({ title: "Lỗi", description: "Không thể xóa câu hỏi.", variant: "destructive" });
    }
  };

  const filtered = questions.filter((q) => {
    const matchSearch = q.content.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === "all" || q.type === typeFilter;
    return matchSearch && matchType;
  });

  const selectedType = watch("type");
  const selectedCorrect = watch("correctAnswers") ?? [];

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary">Quản lý câu hỏi</h1>
          <p className="text-sm text-muted-foreground">Tổng cộng {questions.length} câu hỏi</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4 mr-1" />
          Thêm câu hỏi
        </Button>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Tìm kiếm câu hỏi..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="Lọc theo loại" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tất cả loại</SelectItem>
            <SelectItem value="checkbox">Trắc nghiệm</SelectItem>
            <SelectItem value="essay">Tự luận</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nội dung câu hỏi</TableHead>
                <TableHead>Loại</TableHead>
                <TableHead>Số đáp án</TableHead>
                <TableHead className="text-right">Thao tác</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="text-center py-12 text-muted-foreground">
                    <HelpCircle className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Chưa có câu hỏi nào.</p>
                    <Button variant="link" onClick={openCreate}>Tạo câu hỏi đầu tiên</Button>
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((q) => (
                  <TableRow key={q.id}>
                    <TableCell className="font-medium max-w-md">
                      <span className="line-clamp-2">{q.content}</span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={q.type === "checkbox" ? "default" : "secondary"}>
                        {q.type === "checkbox" ? "Trắc nghiệm" : "Tự luận"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {q.type === "checkbox" ? q.options.length : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="icon" onClick={() => openEdit(q)}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="text-destructive hover:text-destructive"
                          onClick={() => setDeleteTarget(q)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={showDialog} onOpenChange={(open) => !open && setShowDialog(false)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editTarget ? "Sửa câu hỏi" : "Tạo câu hỏi mới"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-2">
              <Label>Loại câu hỏi</Label>
              <Select
                value={selectedType}
                onValueChange={(v) => {
                  setValue("type", v as "checkbox" | "essay");
                  if (v === "essay") setValue("options", []);
                }}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="checkbox">Trắc nghiệm (Checkbox)</SelectItem>
                  <SelectItem value="essay">Tự luận (Essay)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Nội dung câu hỏi</Label>
              <Textarea
                {...register("content")}
                placeholder="Nhập nội dung câu hỏi..."
                className={errors.content ? "border-destructive" : ""}
              />
              {errors.content && <p className="text-xs text-destructive">{errors.content.message}</p>}
            </div>

            {selectedType === "checkbox" && (
              <div className="space-y-3">
                <Label>Đáp án (ít nhất 2 đáp án)</Label>
                {fields.map((field, idx) => (
                  <div key={field.id} className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedCorrect.includes(String(idx))}
                      onCheckedChange={(checked) => {
                        const current = selectedCorrect;
                        if (checked) {
                          setValue("correctAnswers", [...current, String(idx)]);
                        } else {
                          setValue(
                            "correctAnswers",
                            current.filter((v) => v !== String(idx))
                          );
                        }
                      }}
                    />
                    <Input
                      {...register(`options.${idx}.label`)}
                      {...register(`options.${idx}.value`)}
                      placeholder={`Đáp án ${idx + 1}`}
                      className="flex-1"
                      onChange={(e) => {
                        setValue(`options.${idx}.value`, String(idx));
                        setValue(`options.${idx}.label`, e.target.value);
                      }}
                    />
                    <Button type="button" variant="ghost" size="icon" onClick={() => remove(idx)}>
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ label: "", value: String(fields.length) })}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Thêm đáp án
                </Button>
                <p className="text-xs text-muted-foreground">
                  Đánh dấu checkbox bên cạnh để chọn đáp án đúng
                </p>
              </div>
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setShowDialog(false)}>Hủy</Button>
              <Button type="submit" disabled={saving}>{saving ? "Đang lưu..." : "Lưu câu hỏi"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Xác nhận xóa?</AlertDialogTitle>
            <AlertDialogDescription>
              Bạn có chắc muốn xóa câu hỏi này? Hành động này không thể hoàn tác.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Hủy</AlertDialogCancel>
            <AlertDialogAction onClick={onDelete} className="bg-destructive hover:bg-destructive/90">Xóa</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
