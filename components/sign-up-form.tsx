"use client"

import { useActionState, useState } from "react"
import { useFormStatus } from "react-dom"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Loader2 } from "lucide-react"
import Link from "next/link"
import { signUp } from "@/lib/actions"
import { signUpSchema, type SignUpFormData } from "@/lib/validations"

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
          Signing up...
        </>
      ) : (
        "Sign Up"
      )}
    </Button>
  )
}

export default function SignUpForm() {
  const [state, formAction] = useActionState(signUp, null)
  const [validationErrors, setValidationErrors] = useState<Partial<SignUpFormData>>({})

  const validateForm = (formData: FormData) => {
    const data = {
      email: formData.get("email") as string,
      password: formData.get("password") as string,
    }

    const result = signUpSchema.safeParse(data)
    if (!result.success) {
      const errors: Partial<SignUpFormData> = {}
      result.error.errors.forEach((error) => {
        if (error.path[0]) {
          errors[error.path[0] as keyof SignUpFormData] = error.message
        }
      })
      setValidationErrors(errors)
      return false
    }

    setValidationErrors({})
    return true
  }

  const handleSubmit = (formData: FormData) => {
    if (validateForm(formData)) {
      formAction(formData)
    }
  }

  return (
    <div className="w-full max-w-md space-y-8">
      <div className="space-y-2 text-center">
        <h1 className="text-4xl font-semibold tracking-tight">Join Luck level</h1>
        <p className="text-lg text-gray-600">Create your account</p>
      </div>

      <form action={handleSubmit} className="space-y-6">
        {state?.error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">{state.error}</div>
        )}

        {state?.success && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded">{state.success}</div>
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
            <p className="text-xs text-gray-500">
              Password must be at least 8 characters with uppercase, lowercase, and number
            </p>
          </div>
        </div>

        <SubmitButton />

        <div className="text-center text-gray-600">
          Already have an account?{" "}
          <Link href="/auth/login" className="text-blue-600 hover:underline">
            Sign in
          </Link>
        </div>
      </form>
    </div>
  )
}
