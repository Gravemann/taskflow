<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import z from 'zod'
import BaseInput from './BaseInput.vue'

const schema = z.object({
    email: z
        .string()
        .min(1, 'Email is required')
        .email('Incorrect email')
        .refine(
            async (email) => {
                const isAvailable = await checkEmailAvailable(email)
                return isAvailable
            },
            {
                message: 'Email already taken',
            }
        ),
    password: z.string().min(8, 'Password is too short'),
})

const validationSchema = toTypedSchema(schema)

const { defineField, errors, handleSubmit, isSubmitting } = useForm({
    validationSchema,
})

const [email, emailAttrs] = defineField('email')

const [password, passwordAttrs] = defineField('password')

const onSubmit = handleSubmit(async (values) => {
    await new Promise((resolve) => {
        setTimeout(resolve, 2000)
    })

    console.log(values)
})

let lastCheckedEmail: string | null = null
let lastCheckedResult: boolean | null = null
let latestCallId = 0

async function checkEmailAvailable(email: string): Promise<boolean> {
    if (email === lastCheckedEmail) return lastCheckedResult ?? true

    const callId = ++latestCallId
    await new Promise((resolve) => setTimeout(resolve, 500))

    if (callId !== latestCallId) return true

    const takenEmails = ['test@test.com', 'admin@example.com']
    const result = !takenEmails.includes(email)

    lastCheckedEmail = email
    lastCheckedResult = result
    return result
}
</script>

<template>
    <hr style="margin: 40px 0; border: 1px dashed #ccc" />
    <h3>Validation sandbox</h3>
    <form @submit.prevent="onSubmit">
        <div>
            <BaseInput
                v-model.trim="email"
                type="email"
                placeholder="Email"
                @blur="emailAttrs.onBlur"
            />
            <span v-if="errors.email" style="color: red">
                {{ errors.email }}
            </span>
        </div>

        <div>
            <BaseInput
                v-model="password"
                type="password"
                placeholder="Password"
                @blur="passwordAttrs.onBlur"
            />
            <span v-if="errors.password" style="color: red">
                {{ errors.password }}
            </span>
        </div>

        <button type="submit" :disabled="isSubmitting">Login</button>
    </form>
</template>

<style scoped></style>
