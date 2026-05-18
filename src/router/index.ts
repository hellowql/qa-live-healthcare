import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router';
import Home from '../views/Home.vue';
import Consultation from '../views/Consultation.vue';
import DoctorLogin from '../views/DoctorLogin.vue';
import DoctorRoom from '../views/DoctorRoom.vue';
import Doctors from '../views/Doctors.vue';
import About from '../views/About.vue';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    name: 'Home',
    component: Home,
  },
  {
    path: '/consultation',
    name: 'Consultation',
    component: Consultation,
  },
  {
    path: '/consultation/:doctorUsername',
    name: 'ConsultationRoom',
    component: Consultation,
  },
  {
    path: '/doctors',
    name: 'Doctors',
    component: Doctors,
  },
  {
    path: '/about',
    name: 'About',
    component: About,
  },
  {
    path: '/doctor/login',
    name: 'DoctorLogin',
    component: DoctorLogin,
  },
  {
    path: '/doctor/room/:username',
    name: 'DoctorRoom',
    component: DoctorRoom,
  },

  // ==================== 预约挂号相关路由 ====================

  // 患者端预约路由
  {
    path: '/appointments',
    name: 'Appointments',
    component: () => import('../views/Appointments.vue'),
    meta: { role: 'patient' },
  },
  {
    path: '/appointments/book/:doctorId',
    name: 'BookAppointment',
    component: () => import('../views/BookAppointment.vue'),
    meta: { role: 'patient' },
  },

  // 医生端预约路由
  {
    path: '/doctor/schedule',
    name: 'DoctorSchedule',
    component: () => import('../views/DoctorSchedule.vue'),
    meta: { requiresAuth: true, role: 'doctor' },
  },
  {
    path: '/doctor/appointments',
    name: 'DoctorAppointments',
    component: () => import('../views/DoctorAppointments.vue'),
    meta: { requiresAuth: true, role: 'doctor' },
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
