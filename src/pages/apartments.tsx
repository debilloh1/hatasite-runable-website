import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Phone, MapPin, Home, Layers, ArrowUpDown } from "lucide-react";
import { siteConfig } from "@/config";

export default function ApartmentsPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["apartments"],
    queryFn: async () => {
      const res = await apiClient.apartments.$get();
      if (!res.ok) throw new Error("Failed to fetch apartments");
      return res.json();
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-foreground mx-auto"></div>
          <p className="mt-4 text-muted-foreground">Загрузка...</p>
        </div>
      </div>
    );
  }

  const apartments = data?.apartments || [];

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">{siteConfig.site.name}</h1>
              <p className="text-muted-foreground mt-1">{siteConfig.site.tagline}</p>
            </div>
            <a href={`tel:${siteConfig.site.contact.phone}`}>
              <Button size="lg" className="gap-2">
                <Phone className="h-5 w-5" />
                {siteConfig.site.contact.phone}
              </Button>
            </a>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-12">
        {apartments.length === 0 ? (
          <div className="text-center py-20">
            <Home className="h-16 w-16 mx-auto text-muted-foreground" />
            <h2 className="mt-4 text-2xl font-semibold text-foreground">Нет доступных квартир</h2>
            <p className="mt-2 text-muted-foreground">Пока нет объявлений. Загляните позже!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {apartments.map((apartment: any) => (
              <Card key={apartment.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <div className="relative h-64 overflow-hidden bg-muted">
                  {apartment.images && apartment.images[0] ? (
                    <img
                      src={apartment.images[0]}
                      alt={apartment.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Home className="h-16 w-16 text-muted-foreground" />
                    </div>
                  )}
                  <div className="absolute top-4 right-4">
                    <span className="bg-background/90 backdrop-blur-sm text-foreground px-3 py-1 rounded-full text-sm font-semibold">
                      {apartment.listingType === "rent" ? "Аренда" : "Продажа"}
                    </span>
                  </div>
                </div>
                <CardHeader>
                  <CardTitle>{apartment.title}</CardTitle>
                  <CardDescription className="flex items-center gap-1 mt-2">
                    <MapPin className="h-4 w-4" />
                    {apartment.address}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4 line-clamp-2">{apartment.description}</p>
                  
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                        <Home className="h-4 w-4" />
                      </div>
                      <div className="text-sm font-medium">{apartment.rooms} комн.</div>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                        <Layers className="h-4 w-4" />
                      </div>
                      <div className="text-sm font-medium">{apartment.area} м²</div>
                    </div>
                    {apartment.floor && (
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                          <ArrowUpDown className="h-4 w-4" />
                        </div>
                        <div className="text-sm font-medium">
                          {apartment.floor}{apartment.totalFloors ? `/${apartment.totalFloors}` : ""} эт.
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-4 border-t">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="text-2xl font-bold text-foreground">
                          {apartment.price.toLocaleString()} ₽
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {apartment.listingType === "rent" ? "в месяц" : ""}
                        </div>
                      </div>
                      <a href={`tel:${siteConfig.site.contact.phone}`}>
                        <Button>
                          <Phone className="h-4 w-4 mr-2" />
                          Позвонить
                        </Button>
                      </a>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <footer className="border-t mt-20">
        <div className="container mx-auto px-4 py-8 text-center text-muted-foreground">
          <p>&copy; 2024 {siteConfig.site.name}. Все права защищены.</p>
        </div>
      </footer>
    </div>
  );
}
