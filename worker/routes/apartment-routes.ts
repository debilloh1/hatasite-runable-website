import { Hono } from "hono";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
import { eq } from "drizzle-orm";
import { authenticatedOnly } from "../middleware/auth";
import type { HonoContext } from "../types";
import { apartments } from "../db/schema";

const createApartmentSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  price: z.number().min(0),
  area: z.number().min(1),
  rooms: z.number().min(0),
  floor: z.number().optional(),
  totalFloors: z.number().optional(),
  address: z.string().min(1),
  images: z.array(z.string()),
  status: z.enum(["available", "rented", "sold"]).default("available"),
  listingType: z.enum(["rent", "sale"]).default("rent"),
});

const updateApartmentSchema = createApartmentSchema.partial();

export const apartmentRoutes = new Hono<HonoContext>()
  .get("/", async (c) => {
    const db = c.get("db");
    const allApartments = await db.select().from(apartments).all();
    
    return c.json({
      apartments: allApartments.map((apt) => ({
        ...apt,
        images: JSON.parse(apt.images),
      })),
    });
  })
  .get("/:id", async (c) => {
    const db = c.get("db");
    const id = c.req.param("id");
    
    const apartment = await db
      .select()
      .from(apartments)
      .where(eq(apartments.id, id))
      .get();
      
    if (!apartment) {
      return c.json({ error: "Apartment not found" }, 404);
    }
    
    return c.json({
      apartment: {
        ...apartment,
        images: JSON.parse(apartment.images),
      },
    });
  })
  .post(
    "/",
    authenticatedOnly,
    zValidator("json", createApartmentSchema),
    async (c) => {
      const db = c.get("db");
      const data = c.req.valid("json");
      
      const id = crypto.randomUUID();
      const now = new Date();
      
      await db.insert(apartments).values({
        id,
        title: data.title,
        description: data.description,
        price: data.price,
        area: data.area,
        rooms: data.rooms,
        floor: data.floor,
        totalFloors: data.totalFloors,
        address: data.address,
        images: JSON.stringify(data.images),
        status: data.status,
        listingType: data.listingType,
        createdAt: now,
        updatedAt: now,
      });
      
      const apartment = await db
        .select()
        .from(apartments)
        .where(eq(apartments.id, id))
        .get();
        
      return c.json({
        apartment: {
          ...apartment,
          images: JSON.parse(apartment!.images),
        },
      });
    }
  )
  .put(
    "/:id",
    authenticatedOnly,
    zValidator("json", updateApartmentSchema),
    async (c) => {
      const db = c.get("db");
      const id = c.req.param("id");
      const data = c.req.valid("json");
      
      const existing = await db
        .select()
        .from(apartments)
        .where(eq(apartments.id, id))
        .get();
        
      if (!existing) {
        return c.json({ error: "Apartment not found" }, 404);
      }
      
      const updateData: any = {
        updatedAt: new Date(),
      };
      
      if (data.title !== undefined) updateData.title = data.title;
      if (data.description !== undefined) updateData.description = data.description;
      if (data.price !== undefined) updateData.price = data.price;
      if (data.area !== undefined) updateData.area = data.area;
      if (data.rooms !== undefined) updateData.rooms = data.rooms;
      if (data.floor !== undefined) updateData.floor = data.floor;
      if (data.totalFloors !== undefined) updateData.totalFloors = data.totalFloors;
      if (data.address !== undefined) updateData.address = data.address;
      if (data.images !== undefined) updateData.images = JSON.stringify(data.images);
      if (data.status !== undefined) updateData.status = data.status;
      if (data.listingType !== undefined) updateData.listingType = data.listingType;
      
      await db
        .update(apartments)
        .set(updateData)
        .where(eq(apartments.id, id));
        
      const updated = await db
        .select()
        .from(apartments)
        .where(eq(apartments.id, id))
        .get();
        
      return c.json({
        apartment: {
          ...updated,
          images: JSON.parse(updated!.images),
        },
      });
    }
  )
  .delete("/:id", authenticatedOnly, async (c) => {
    const db = c.get("db");
    const id = c.req.param("id");
    
    const existing = await db
      .select()
      .from(apartments)
      .where(eq(apartments.id, id))
      .get();
      
    if (!existing) {
      return c.json({ error: "Apartment not found" }, 404);
    }
    
    await db.delete(apartments).where(eq(apartments.id, id));
    
    return c.json({ success: true });
  });
