"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { ImagePlusIcon, Loader2Icon, PlusIcon, XIcon } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import { toast } from "sonner"
import { z } from "zod"

import { createClientAction } from "@/plataforma/actions/clientes"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

const clientSchema = z.object({
  name: z.string().min(1, "El nombre es obligatorio").max(120),
  contactName: z.string().max(80).optional(),
  email: z
    .string()
    .email("Correo inválido")
    .optional()
    .or(z.literal("")),
  phone: z.string().max(30).optional(),
  rfc: z.string().max(20).optional(),
  city: z.string().max(80).optional(),
  state: z.string().max(80).optional(),
  notes: z.string().max(500).optional(),
})

type ClientFormValues = z.infer<typeof clientSchema>

interface AddClientDialogProps {
  onCreated?: () => void
}

export function AddClientDialog({ onCreated }: AddClientDialogProps) {
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [logoPreview, setLogoPreview] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const form = useForm<ClientFormValues>({
    resolver: zodResolver(clientSchema),
    defaultValues: {
      name: "",
      contactName: "",
      email: "",
      phone: "",
      rfc: "",
      city: "",
      state: "",
      notes: "",
    },
  })

  useEffect(() => {
    return () => {
      if (logoPreview) {
        URL.revokeObjectURL(logoPreview)
      }
    }
  }, [logoPreview])

  function clearLogo() {
    if (logoPreview) {
      URL.revokeObjectURL(logoPreview)
    }
    setLogoFile(null)
    setLogoPreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  function handleLogoChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    if (!file.type.startsWith("image/")) {
      toast.error("Selecciona una imagen válida")
      event.target.value = ""
      return
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error("El logo no puede superar 2 MB")
      event.target.value = ""
      return
    }

    if (logoPreview) {
      URL.revokeObjectURL(logoPreview)
    }

    setLogoFile(file)
    setLogoPreview(URL.createObjectURL(file))
  }

  function resetForm() {
    form.reset()
    clearLogo()
  }

  function onSubmit(values: ClientFormValues) {
    startTransition(async () => {
      const formData = new FormData()
      if (logoFile) {
        formData.set("logo", logoFile)
      }

      const result = await createClientAction(
        {
          name: values.name,
          contactName: values.contactName,
          email: values.email,
          phone: values.phone,
          rfc: values.rfc,
          city: values.city,
          state: values.state,
          notes: values.notes,
        },
        formData
      )

      if (!result.ok) {
        toast.error(result.error)
        return
      }

      toast.success("Cliente agregado")
      resetForm()
      setOpen(false)
      onCreated?.()
    })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) {
          resetForm()
        }
      }}
    >
      <DialogTrigger render={<Button type="button" className="h-9 gap-1.5" />}>
        <PlusIcon className="size-4" />
        Agregar cliente
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg" showCloseButton>
        <DialogHeader>
          <DialogTitle>Nuevo cliente</DialogTitle>
          <DialogDescription>
            Registra logo, contacto y ubicación del cliente.
          </DialogDescription>
        </DialogHeader>

        <form
          className="space-y-4"
          onSubmit={form.handleSubmit(onSubmit)}
          noValidate
        >
          <Field className="sm:col-span-2">
            <FieldLabel>Logo de la empresa</FieldLabel>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="relative flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-dashed border-border bg-muted/30 transition-colors hover:bg-muted/50"
                aria-label="Subir logo"
              >
                {logoPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoPreview}
                    alt="Vista previa del logo"
                    className="size-full object-contain p-1.5"
                  />
                ) : (
                  <ImagePlusIcon className="size-5 text-muted-foreground" />
                )}
              </button>
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Elegir imagen
                  </Button>
                  {logoFile ? (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={clearLogo}
                    >
                      <XIcon className="size-3.5" />
                      Quitar
                    </Button>
                  ) : null}
                </div>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG, WEBP o SVG · máx. 2 MB
                </p>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/svg+xml"
                className="sr-only"
                onChange={handleLogoChange}
              />
            </div>
          </Field>

          <FieldGroup className="grid gap-3 sm:grid-cols-2">
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field
                  data-invalid={fieldState.invalid}
                  className="sm:col-span-2"
                >
                  <FieldLabel htmlFor="client-name">
                    Nombre / razón social
                  </FieldLabel>
                  <Input
                    {...field}
                    id="client-name"
                    placeholder="Transportes del Golfo SA"
                    autoComplete="organization"
                  />
                  {fieldState.invalid ? (
                    <FieldError errors={[fieldState.error]} />
                  ) : null}
                </Field>
              )}
            />

            <Controller
              name="contactName"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="client-contact">Contacto</FieldLabel>
                  <Input
                    {...field}
                    id="client-contact"
                    placeholder="Nombre del contacto"
                  />
                </Field>
              )}
            />

            <Controller
              name="rfc"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="client-rfc">RFC</FieldLabel>
                  <Input
                    {...field}
                    id="client-rfc"
                    placeholder="XAXX010101000"
                    className="uppercase"
                  />
                </Field>
              )}
            />

            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="client-email">Correo</FieldLabel>
                  <Input
                    {...field}
                    id="client-email"
                    type="email"
                    placeholder="correo@empresa.com"
                  />
                  {fieldState.invalid ? (
                    <FieldError errors={[fieldState.error]} />
                  ) : null}
                </Field>
              )}
            />

            <Controller
              name="phone"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="client-phone">Teléfono</FieldLabel>
                  <Input
                    {...field}
                    id="client-phone"
                    placeholder="229 123 4567"
                  />
                </Field>
              )}
            />

            <Controller
              name="city"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="client-city">Ciudad</FieldLabel>
                  <Input {...field} id="client-city" placeholder="Veracruz" />
                </Field>
              )}
            />

            <Controller
              name="state"
              control={form.control}
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="client-state">Estado</FieldLabel>
                  <Input {...field} id="client-state" placeholder="Veracruz" />
                </Field>
              )}
            />

            <Controller
              name="notes"
              control={form.control}
              render={({ field }) => (
                <Field className="sm:col-span-2">
                  <FieldLabel htmlFor="client-notes">Notas</FieldLabel>
                  <Textarea
                    {...field}
                    id="client-notes"
                    placeholder="Horarios, preferencias de unidad, etc."
                    rows={3}
                  />
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={isPending}
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <>
                  <Loader2Icon className="size-4 animate-spin" />
                  Guardando
                </>
              ) : (
                "Guardar cliente"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
