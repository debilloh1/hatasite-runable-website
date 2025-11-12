import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { authClient } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Pencil, Trash2, LogOut, Home } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function AdminApartmentsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingApartment, setEditingApartment] = useState<any>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    area: "",
    rooms: "",
    floor: "",
    totalFloors: "",
    address: "",
    images: [""],
    status: "available",
    listingType: "rent",
  });

  const { data: session } = useQuery({
    queryKey: ["session"],
    queryFn: async () => {
      const session = await authClient.getSession();
      if (!session) {
        navigate("/sign-in");
      }
      return session;
    },
  });

  const { data, isLoading } = useQuery({
    queryKey: ["apartments"],
    queryFn: async () => {
      const res = await apiClient.apartments.$get();
      if (!res.ok) throw new Error("Failed to fetch apartments");
      return res.json();
    },
    enabled: !!session,
  });

  const createMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiClient.apartments.$post({ json: data });
      if (!res.ok) throw new Error("Failed to create apartment");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["apartments"] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: any }) => {
      const res = await apiClient.apartments[":id"].$put({
        param: { id },
        json: data,
      });
      if (!res.ok) throw new Error("Failed to update apartment");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["apartments"] });
      setIsDialogOpen(false);
      resetForm();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiClient.apartments[":id"].$delete({
        param: { id },
      });
      if (!res.ok) throw new Error("Failed to delete apartment");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["apartments"] });
    },
  });

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      price: "",
      area: "",
      rooms: "",
      floor: "",
      totalFloors: "",
      address: "",
      images: [""],
      status: "available",
      listingType: "rent",
    });
    setEditingApartment(null);
  };

  const handleEdit = (apartment: any) => {
    setEditingApartment(apartment);
    setFormData({
      title: apartment.title,
      description: apartment.description,
      price: apartment.price.toString(),
      area: apartment.area.toString(),
      rooms: apartment.rooms.toString(),
      floor: apartment.floor?.toString() || "",
      totalFloors: apartment.totalFloors?.toString() || "",
      address: apartment.address,
      images: apartment.images || [""],
      status: apartment.status,
      listingType: apartment.listingType,
    });
    setIsDialogOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const submitData = {
      title: formData.title,
      description: formData.description,
      price: parseFloat(formData.price),
      area: parseFloat(formData.area),
      rooms: parseInt(formData.rooms),
      floor: formData.floor ? parseInt(formData.floor) : undefined,
      totalFloors: formData.totalFloors ? parseInt(formData.totalFloors) : undefined,
      address: formData.address,
      images: formData.images.filter((img) => img.trim() !== ""),
      status: formData.status as "available" | "rented" | "sold",
      listingType: formData.listingType as "rent" | "sale",
    };

    if (editingApartment) {
      updateMutation.mutate({ id: editingApartment.id, data: submitData });
    } else {
      createMutation.mutate(submitData);
    }
  };

  const handleLogout = async () => {
    await authClient.signOut();
    navigate("/sign-in");
  };

  const apartments = data?.apartments || [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-foreground"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">Управление объявлениями</h1>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => navigate("/apartments")}>
                <Home className="h-4 w-4 mr-2" />
                К каталогу
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="h-4 w-4 mr-2" />
                Выйти
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">Все объявления ({apartments.length})</h2>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button onClick={resetForm}>
                <Plus className="h-4 w-4 mr-2" />
                Добавить квартиру
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>
                  {editingApartment ? "Редактировать объявление" : "Новое объявление"}
                </DialogTitle>
                <DialogDescription>
                  Заполните информацию о квартире
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="title">Название</Label>
                  <Input
                    id="title"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">Описание</Label>
                  <Textarea
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    required
                    rows={4}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="price">Цена (₽)</Label>
                    <Input
                      id="price"
                      type="number"
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="area">Площадь (м²)</Label>
                    <Input
                      id="area"
                      type="number"
                      value={formData.area}
                      onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="rooms">Комнат</Label>
                    <Input
                      id="rooms"
                      type="number"
                      value={formData.rooms}
                      onChange={(e) => setFormData({ ...formData, rooms: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="floor">Этаж</Label>
                    <Input
                      id="floor"
                      type="number"
                      value={formData.floor}
                      onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label htmlFor="totalFloors">Всего этажей</Label>
                    <Input
                      id="totalFloors"
                      type="number"
                      value={formData.totalFloors}
                      onChange={(e) => setFormData({ ...formData, totalFloors: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="address">Адрес</Label>
                  <Input
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Фотографии (URL)</Label>
                  {formData.images.map((img, idx) => (
                    <div key={idx} className="flex gap-2 mb-2">
                      <Input
                        value={img}
                        onChange={(e) => {
                          const newImages = [...formData.images];
                          newImages[idx] = e.target.value;
                          setFormData({ ...formData, images: newImages });
                        }}
                        placeholder="/apartment-modern.png"
                      />
                      {idx === formData.images.length - 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            setFormData({ ...formData, images: [...formData.images, ""] })
                          }
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="listingType">Тип</Label>
                    <Select
                      value={formData.listingType}
                      onValueChange={(value) => setFormData({ ...formData, listingType: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="rent">Аренда</SelectItem>
                        <SelectItem value="sale">Продажа</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="status">Статус</Label>
                    <Select
                      value={formData.status}
                      onValueChange={(value) => setFormData({ ...formData, status: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="available">Доступна</SelectItem>
                        <SelectItem value="rented">Сдана</SelectItem>
                        <SelectItem value="sold">Продана</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                    Отмена
                  </Button>
                  <Button type="submit">
                    {editingApartment ? "Сохранить" : "Создать"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {apartments.map((apartment: any) => (
            <Card key={apartment.id}>
              <CardHeader>
                <CardTitle className="text-lg">{apartment.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  <p className="text-muted-foreground line-clamp-2">{apartment.description}</p>
                  <div className="flex justify-between">
                    <span>Цена:</span>
                    <span className="font-semibold">{apartment.price.toLocaleString()} ₽</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Комнат:</span>
                    <span>{apartment.rooms}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Площадь:</span>
                    <span>{apartment.area} м²</span>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleEdit(apartment)}
                    className="flex-1"
                  >
                    <Pencil className="h-4 w-4 mr-1" />
                    Изменить
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => {
                      if (confirm("Удалить это объявление?")) {
                        deleteMutation.mutate(apartment.id);
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
}
