<template>
  <div class="doctor-appointments-page">
    <a-card title="预约看板">
      <template #extra>
        <a-space>
          <a-statistic title="待确认" :value="statistics.pending" :value-style="{ color: '#faad14' }" />
          <a-statistic title="已确认" :value="statistics.confirmed" :value-style="{ color: '#52c41a' }" />
          <a-statistic title="已完成" :value="statistics.completed" :value-style="{ color: '#1890ff' }" />
        </a-space>
      </template>

      <a-spin :spinning="loading">
        <a-empty v-if="!currentDoctor" description="请先登录">
          <template #extra>
            <a-button type="primary" @click="goLogin">去登录</a-button>
          </template>
        </a-empty>
        <div v-else>
          <a-tabs v-model:activeKey="activeTab">
            <a-tab-pane key="pending" tab="待确认">
              <a-table
                :columns="columns"
                :data-source="pendingAppointments"
                :pagination="false"
                row-key="id"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'patientName'">
                    {{ record.patientName }}
                  </template>
                  <template v-if="column.key === 'time'">
                    {{ record.appointmentDate }} {{ record.appointmentTime }}
                  </template>
                  <template v-if="column.key === 'status'">
                    <a-tag color="orange">待确认</a-tag>
                  </template>
                  <template v-if="column.key === 'action'">
                    <a-space>
                      <a-button type="primary" size="small" @click="confirmAppointment(record)">
                        确认
                      </a-button>
                      <a-button size="small" @click="completeAppointment(record)">
                        完成
                      </a-button>
                    </a-space>
                  </template>
                </template>
              </a-table>
            </a-tab-pane>

            <a-tab-pane key="confirmed" tab="已确认">
              <a-table
                :columns="columns"
                :data-source="confirmedAppointments"
                :pagination="false"
                row-key="id"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'patientName'">
                    {{ record.patientName }}
                  </template>
                  <template v-if="column.key === 'time'">
                    {{ record.appointmentDate }} {{ record.appointmentTime }}
                  </template>
                  <template v-if="column.key === 'status'">
                    <a-tag color="green">已确认</a-tag>
                  </template>
                  <template v-if="column.key === 'action'">
                    <a-button type="primary" size="small" @click="completeAppointment(record)">
                      完成就诊
                    </a-button>
                  </template>
                </template>
              </a-table>
            </a-tab-pane>

            <a-tab-pane key="completed" tab="已完成">
              <a-table
                :columns="completedColumns"
                :data-source="completedAppointments"
                :pagination="{ pageSize: 10 }"
                row-key="id"
              />
            </a-tab-pane>

            <a-tab-pane key="cancelled" tab="已取消">
              <a-table
                :columns="cancelledColumns"
                :data-source="cancelledAppointments"
                :pagination="{ pageSize: 10 }"
                row-key="id"
              />
            </a-tab-pane>
          </a-tabs>
        </div>
      </a-spin>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { store, Appointment, AppointmentStatus } from '../store';

const router = useRouter();

const loading = ref(false);
const activeTab = ref('pending');

const currentDoctor = computed(() => store.state.currentDoctor);

const allAppointments = computed(() => {
  if (!currentDoctor.value) return [];
  return store.getAppointmentsByDoctor(currentDoctor.value.id);
});

const pendingAppointments = computed(() =>
  allAppointments.value.filter(a => a.status === AppointmentStatus.PENDING)
);

const confirmedAppointments = computed(() =>
  allAppointments.value.filter(a => a.status === AppointmentStatus.CONFIRMED)
);

const completedAppointments = computed(() =>
  allAppointments.value.filter(a => a.status === AppointmentStatus.COMPLETED)
);

const cancelledAppointments = computed(() =>
  allAppointments.value.filter(a => a.status === AppointmentStatus.CANCELLED)
);

const statistics = computed(() => ({
  pending: pendingAppointments.value.length,
  confirmed: confirmedAppointments.value.length,
  completed: completedAppointments.value.length,
}));

const columns = [
  { title: '患者姓名', dataIndex: 'patientName', key: 'patientName' },
  { title: '预约时间', key: 'time' },
  { title: '状态', key: 'status' },
  { title: '操作', key: 'action', width: 200 },
];

const completedColumns = [
  { title: '患者姓名', dataIndex: 'patientName', key: 'patientName' },
  { title: '预约时间', key: 'time', customRender: ({ record }: { record: Appointment }) => `${record.appointmentDate} ${record.appointmentTime}` },
  { title: '完成时间', dataIndex: 'updatedAt', key: 'updatedAt', customRender: ({ text }: { text: string }) => text ? new Date(text).toLocaleString() : '-' },
];

const cancelledColumns = [
  { title: '患者姓名', dataIndex: 'patientName', key: 'patientName' },
  { title: '预约时间', key: 'time', customRender: ({ record }: { record: Appointment }) => `${record.appointmentDate} ${record.appointmentTime}` },
  { title: '取消原因', dataIndex: 'cancelReason', key: 'cancelReason' },
];

const confirmAppointment = (appointment: Appointment) => {
  store.confirmAppointment(appointment.id);
  message.success('已确认预约');
};

const completeAppointment = (appointment: Appointment) => {
  store.completeAppointment(appointment.id);
  message.success('已完成就诊');
};

const goLogin = () => router.push('/doctor/login');

onMounted(() => {
  if (!currentDoctor.value) {
    message.info('请先登录医生账号');
  }
});
</script>

<style scoped>
.doctor-appointments-page {
  padding: 24px;
}
</style>
