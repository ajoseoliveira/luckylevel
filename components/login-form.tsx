"use client"

import { useActionState, useState, useEffect } from "react"
import { useFormStatus } from "react-dom"
import { useRouter, useSearchParams } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2 } from "lucide-react"
import Link from "next/link"
import { signIn } from "@/lib/actions"
import { loginSchema, type LoginFormData } from "@/lib/validations"
import { useToast } from "@/hooks/use-toast"

function SubmitButton() {
  const { pending } = useFormStatus()

  return (
    <Button
      type="submit"
      disabled={pending}
      className="w-full bg-blue-600 hover:bg-blue-700 text-white py-6 text-lg font-medium rounded-lg h-[60px]"
    >
      {pending ? (
        <>
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          Signing in...
        </>
      ) : (
        "Sign In"
      )}
    </Button>
  )
}

export default function LoginForm() {
  const [state, formAction] = useActionState(signIn, null)
  const [validationErrors, setValidationErrors] = useState<Partial<LoginFormData>>({})
  const router = useRouter()
  const searchParams = useSearchParams()
  const { toast } = useToast()

  const redirectTo = searchParams.get("redirectTo")

  useEffect(() => {
    if (state?.success) {
      toast({
        title: "Login realizado com sucesso!",
        description: "Redirecionando...",
      })
      setTimeout(() => {
        const destination = redirectTo || "/dashboard"
        router.push(destination)
      }, 1000)
    }
    if (state?.error) {
      toast({
        title: "Erro no login",
        description: state.error,
        variant: "destructive",
      })
    }
  }, [state?.success, state?.error, router, toast, redirectTo])

  const validateForm = (formData: FormData) => {
    const data = {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    }

    const result = loginSchema.safeParse(data)
    if (!result.success) {
      const errors: Partial<LoginFormData> = {}
      result.error.errors.forEach((error) => {
        if (error.path[0]) {
          errors[error.path[0] as keyof LoginFormData] = error.message
        }
      })
      setValidationErrors(errors)
      return false
    }

    setValidationErrors({})
    return true
  }

  const handleSubmit = (formData: FormData) => {
    try {
      if (validateForm(formData)) {
        formAction(formData)
      }
    } catch (error) {
      console.error("[v0] Login form submission error:", error)
      toast({
        title: "Erro inesperado",
        description: "Tente novamente em alguns instantes",
        variant: "destructive",
      })
    }
  }

  return (
    <div className="w-full max-w-md space-y-8">
      <div className="space-y-2 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">Welcome to Lucky Level</h1>
        <p className="text-lg text-gray-600">Sign in to your account</p>
      </div>

      <form action={handleSubmit} className="space-y-6">
        {state?.error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{state.error}</div>
        )}

        <div className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
              className={`bg-white border-gray-300 ${validationErrors.email ? "border-red-500 focus:border-red-500" : ""}`}
            />
            {validationErrors.email && <p className="text-sm text-red-600">{validationErrors.email}</p>}
          </div>
          <div className="space-y-2">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              className={`bg-white border-gray-300 ${validationErrors.password ? "border-red-500 focus:border-red-500" : ""}`}
            />
            {validationErrors.password && <p className="text-sm text-red-600">{validationErrors.password}</p>}
          </div>
        </div>

        <SubmitButton />

        <div className="text-center text-gray-600">
          Don't have an account?{" "}
          <Link href="/auth/sign-up" className="text-blue-600 hover:underline">
            Sign up
          </Link>
        </div>
      </form>
    </div>
  )
}
