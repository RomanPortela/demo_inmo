'use client';

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { type Lead } from "@/types";
import { useCreateLead } from "@/lib/supabase/queries";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from "@/components/ui/dialog";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

const formSchema = z.object({
    property_type: z.string().min(1, "Requerido"),
    owner_first_name: z.string().optional(),
    owner_last_name: z.string().optional(),
    owner_phone: z.string().optional(),
    property_phone: z.string().optional(),
    location: z.string().optional(),
    source: z.string().optional(),
    notes: z.string().optional(),
});

interface LeadDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    lead?: Lead;
}

export function LeadDialog({ open, onOpenChange, lead }: LeadDialogProps) {
    const createLead = useCreateLead();

    const form = useForm<z.infer<typeof formSchema>>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            property_type: lead?.property_type || "",
            owner_first_name: lead?.owner_first_name || "",
            owner_last_name: lead?.owner_last_name || "",
            owner_phone: lead?.owner_phone || "",
            property_phone: lead?.property_phone || "",
            location: lead?.location || "",
            source: lead?.source || "",
            notes: lead?.notes || "",
        },
    });

    async function onSubmit(values: z.infer<typeof formSchema>) {
        await createLead.mutateAsync(values);
        form.reset();
        onOpenChange(false);
    }

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>{lead ? "Editar Lead" : "Nuevo Lead Inmobiliario"}</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="property_type"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Tipo de Propiedad</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Casa, Depto, etc." {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="source"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Origen</FormLabel>
                                        <FormControl>
                                            <Input placeholder="Instagram, Referido..." {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="owner_first_name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Nombre Dueño</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="owner_last_name"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Apellido Dueño</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="location"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Ubicación</FormLabel>
                                    <FormControl>
                                        <Input placeholder="Barrio, Ciudad..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <div className="grid grid-cols-2 gap-4">
                            <FormField
                                control={form.control}
                                name="owner_phone"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Teléfono Particular</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                            <FormField
                                control={form.control}
                                name="property_phone"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Teléfono Propiedad</FormLabel>
                                        <FormControl>
                                            <Input {...field} />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>

                        <FormField
                            control={form.control}
                            name="notes"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Notas</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Detalles relevantes..." className="resize-none" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <DialogFooter>
                            <Button type="submit" disabled={createLead.isPending}>
                                {createLead.isPending ? "Guardando..." : lead ? "Actualizar" : "Crear Lead"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
