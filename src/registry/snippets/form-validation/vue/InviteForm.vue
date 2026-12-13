<script setup lang="ts">
import { InviteSchema, type Invite } from './invite-schema';
import { useZodForm } from './useZodForm';

const emit = defineEmits<{ invite: [data: Invite] }>();
const { values, errors, touch, submit } = useZodForm(InviteSchema, { email: '', role: 'member', seats: '1', message: '' });
const onSubmit = submit((data) => emit('invite', data));
</script>

<template>
  <form class="form" novalidate @submit.prevent="onSubmit">
    <label for="email">Email</label>
    <input id="email" v-model="values.email" type="email" :aria-invalid="!!errors.email" aria-describedby="email-error" @blur="touch('email')" />
    <p v-if="errors.email" id="email-error" class="error">{{ errors.email }}</p>

    <label for="role">Role</label>
    <select id="role" v-model="values.role">
      <option value="admin">Admin</option>
      <option value="member">Member</option>
      <option value="viewer">Viewer</option>
    </select>

    <label for="seats">Seats</label>
    <input id="seats" v-model="values.seats" type="number" min="1" max="50" :aria-invalid="!!errors.seats" aria-describedby="seats-error" @blur="touch('seats')" />
    <p v-if="errors.seats" id="seats-error" class="error">{{ errors.seats }}</p>

    <button type="submit">Send invite</button>
  </form>
</template>

<style scoped>
.form { display: grid; gap: 0.5rem; max-width: 28rem; }
label { margin-top: 0.5rem; font-size: 0.875rem; font-weight: 500; }
input, select { height: 2.5rem; padding: 0 0.75rem; border: 1px solid #e4e4e7; border-radius: 0.375rem; font: inherit; }
[aria-invalid='true'] { border-color: #dc2626; }
.error { margin: 0; color: #b91c1c; font-size: 0.75rem; }
button { height: 2.75rem; margin-top: 0.75rem; border: 0; border-radius: 0.375rem; background: #18181b; color: #fff; font-weight: 500; cursor: pointer; }
:focus-visible { outline: 2px solid #18181b; outline-offset: 2px; }
</style>
