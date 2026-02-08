"use client"

import * as React from "react"
import { Upload, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"

interface ImageUploadProps {
    value?: string | null
    onChange: (file: File | null) => void
    onRemove?: () => void
    className?: string
}

export function ImageUpload({ value, onChange, onRemove, className }: ImageUploadProps) {
    const inputRef = React.useRef<HTMLInputElement>(null)
    const [preview, setPreview] = React.useState<string | null>(null)

    React.useEffect(() => {
        if (value && typeof value === 'string') {
            setPreview(value)
        }
    }, [value])

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (file) {
            onChange(file)
            const reader = new FileReader()
            reader.onloadend = () => {
                setPreview(reader.result as string)
            }
            reader.readAsDataURL(file)
        }
    }

    const handleRemove = () => {
        setPreview(null)
        onChange(null)
        if (inputRef.current) {
            inputRef.current.value = ""
        }
        onRemove?.()
    }

    return (
        <div className={cn("space-y-2", className)}>
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
            />

            {preview ? (
                <div className="relative w-full h-40 rounded-lg overflow-hidden border bg-muted">
                    <img
                        src={preview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                    />
                    <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-2 right-2 h-7 w-7"
                        onClick={handleRemove}
                    >
                        <X className="h-4 w-4" />
                    </Button>
                </div>
            ) : (
                <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="w-full h-40 border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-2 text-muted-foreground hover:border-primary hover:text-primary transition-colors"
                >
                    <Upload className="h-8 w-8" />
                    <span className="text-sm font-medium">Subir imagen</span>
                    <span className="text-xs">PNG, JPG hasta 5MB</span>
                </button>
            )}
        </div>
    )
}
