<template>
  <div class="appointments-page">
    <a-tabs v-model:activeKey="activeTab">
      <a-tab-pane key="list" tab="我的预约">
        <div v-if="!currentPatient">
          <a-result status="warning" title="请先验证身份" sub-title="在首页输入姓名和出生日期后即可查看预约记录">
            <template #extra>
              <a-button type="primary" @click="goHome">前往首页</a-button>
            </template>
          </a-result>
        </div>
        <div v-else>
          <a-empty v-if="appointments.length === 0" description="暂无预约记录">
            <a-button type="primary" @click="goDoctors">去预约</a-button>
          </a-empty>
          <a-list v-else :data-source="appointments" item-layout="horizontal">
            <template #renderItem="{ item }">
              <a-list-item>
                <a-list-item-meta>
                  <template #title>
                    <span>{{ item.doctorName }}</span>
                    <a-tag :color="getStatusColor(item.status)">{{ getStatusText(item.status) }}</a-tag>
                  </template>
                  <template #description>
                    <div>预约时间：{{ item.appointmentDate }} {{ item.appointmentTime }}</div>
                  </template>
                </a-list-item-meta>
                <template #actions>
                  <a-button
                    v-if="item.status === 'pending' || item.status === 'confirmed'"
                    type="text"
                    danger
                    @click="handleCancel(item)"
                  >
                    取消预约
                  </a-button>
                </template>
              </a-list-item>
            </template>
          </a-list>
        </div>
      </a-tab-pane>
    </a-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { store, Appointment, AppointmentStatus } from '../store';

const router = useRouter();
const activeTab = ref('list');

const currentPatient = computed(() => store.state.currentPatient);

const appointments = computed(() => {
  if (!currentPatient.value) return [];
  return store.getAppointmentsByPatient(currentPatient.value.id);
});

const goHome = () => router.push('/');
const goDoctors = () => router.push('/doctors');

const getStatusColor = (status: AppointmentStatus) => {
  const colors: Record<AppointmentStatus, string> = {
    [AppointmentStatus.PENDING]: 'orange',
    [AppointmentStatus.CONFIRMED]: 'green',
    [AppointmentStatus.CANCELLED]: 'red',
    [AppointmentStatus.COMPLETED]: 'blue',
  };
  return colors[status] || 'default';
};

const getStatusText = (status: AppointmentStatus) => {
  const texts: Record<AppointmentStatus, string> = {
    [AppointmentStatus.PENDING]: '待确认',
    [AppointmentStatus.CONFIRMED]: '已确认',
    [AppointmentStatus.CANCELLED]: '已取消',
    [AppointmentStatus.COMPLETED]: '已完成',
  };
  return texts[status] || status;
};

const handleCancel = (appointment: Appointment) => {
  try {
    store.cancelAppointment(appointment.id, '用户主动取消');
    message.success('预约已取消');
  } catch (error: any) {
    message.error(error.message || '取消失败');
  }
};

onMounted(() => {
  if (!currentPatient.value) {
    message.info('请先在首页验证身份');
  }
});
</script>

<style scoped>
.appointments-page {
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
}
</style>
