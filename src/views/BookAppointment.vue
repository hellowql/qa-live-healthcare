<template>
  <div class="book-appointment-page">
    <a-card title="预约挂号">
      <template #extra>
        <a-button @click="goBack">返回</a-button>
      </template>

      <a-spin :spinning="loading">
        <!-- 医生信息 -->
        <a-descriptions title="医生信息" :column="2" bordered>
          <a-descriptions-item label="医生姓名">{{ doctor?.name }}</a-descriptions-item>
          <a-descriptions-item label="职称">{{ doctor?.title }}</a-descriptions-item>
          <a-descriptions-item label="科室">{{ doctor?.department }}</a-descriptions-item>
          <a-descriptions-item label="专长">
            <a-tag v-for="spec in doctor?.specialties" :key="spec" color="blue">{{ spec }}</a-tag>
          </a-descriptions-item>
        </a-descriptions>

        <a-divider>选择预约时间</a-divider>

        <!-- 日期选择 -->
        <div class="date-picker">
          <a-select
            v-model:value="selectedDate"
            placeholder="选择日期"
            style="width: 200px"
            @change="onDateChange"
          >
            <a-select-option v-for="date in availableDates" :key="date" :value="date">
              {{ formatDateDisplay(date) }}
            </a-select-option>
          </a-select>
        </div>

        <!-- 时间段选择 -->
        <a-spin :spinning="schedulesLoading">
          <a-empty v-if="!selectedDate" description="请先选择日期" />
          <a-empty v-else-if="schedules.length === 0" description="该日期无可预约时段" />
          <div v-else class="schedule-list">
            <a-card
              v-for="schedule in schedules"
              :key="schedule.id"
              :class="['schedule-card', { selected: selectedSchedule?.id === schedule.id }]"
              hoverable
              @click="selectSchedule(schedule)"
            >
              <div class="schedule-content">
                <div class="time-range">
                  <ClockCircleOutlined />
                  <span>{{ schedule.startTime }} - {{ schedule.endTime }}</span>
                </div>
                <div class="slots">
                  <span>剩余 {{ schedule.maxAppointments - schedule.bookedCount }} / {{ schedule.maxAppointments }} 名额</span>
                </div>
                <div class="status">
                  <a-tag :color="getScheduleStatusColor(schedule.status)">
                    {{ getScheduleStatusText(schedule.status) }}
                  </a-tag>
                </div>
              </div>
            </a-card>
          </div>
        </a-spin>

        <a-divider />

        <!-- 确认预约 -->
        <div class="confirm-section">
          <a-alert
            v-if="!currentPatient"
            message="请先验证身份"
            description="在首页输入姓名和出生日期完成身份验证后再预约"
            type="warning"
            show-icon
          />
          <div v-else>
            <a-descriptions title="预约信息" :column="1">
              <a-descriptions-item label="患者姓名">{{ currentPatient.name }}</a-descriptions-item>
              <a-descriptions-item label="预约日期">{{ selectedSchedule?.scheduleDate }}</a-descriptions-item>
              <a-descriptions-item label="预约时间">{{ selectedSchedule?.startTime }} - {{ selectedSchedule?.endTime }}</a-descriptions-item>
            </a-descriptions>
          </div>

          <a-button
            type="primary"
            size="large"
            block
            :disabled="!canBook"
            :loading="submitting"
            @click="handleSubmit"
          >
            确认预约
          </a-button>
        </div>
      </a-spin>
    </a-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { message } from 'ant-design-vue';
import { ClockCircleOutlined } from '@ant-design/icons-vue';
import { store, Schedule, ScheduleStatus } from '../store';

const router = useRouter();
const route = useRoute();

const loading = ref(false);
const schedulesLoading = ref(false);
const submitting = ref(false);
const selectedDate = ref<string | null>(null);
const selectedSchedule = ref<Schedule | null>(null);
const doctorId = computed(() => route.params.doctorId as string);

const doctor = computed(() => {
  return store.state.doctors.find(d => d.id === doctorId.value);
});

const currentPatient = computed(() => store.state.currentPatient);

// 获取未来7天的日期
const availableDates = computed(() => {
  const dates: string[] = [];
  const today = new Date();
  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() + i);
    dates.push(date.toISOString().split('T')[0]);
  }
  return dates;
});

const schedules = ref<Schedule[]>([]);

const canBook = computed(() => {
  return currentPatient.value && selectedSchedule.value &&
    selectedSchedule.value.status === ScheduleStatus.AVAILABLE;
});

const formatDateDisplay = (date: string) => {
  const d = new Date(date);
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `${date} ${weekdays[d.getDay()]}`;
};

const getScheduleStatusColor = (status: ScheduleStatus) => {
  const colors: Record<ScheduleStatus, string> = {
    [ScheduleStatus.AVAILABLE]: 'green',
    [ScheduleStatus.FULL]: 'red',
    [ScheduleStatus.CLOSED]: 'gray',
  };
  return colors[status] || 'default';
};

const getScheduleStatusText = (status: ScheduleStatus) => {
  const texts: Record<ScheduleStatus, string> = {
    [ScheduleStatus.AVAILABLE]: '可预约',
    [ScheduleStatus.FULL]: '已满',
    [ScheduleStatus.CLOSED]: '已关闭',
  };
  return texts[status] || status;
};

const onDateChange = () => {
  selectedSchedule.value = null;
  loadSchedules();
};

const loadSchedules = async () => {
  if (!selectedDate.value) return;

  schedulesLoading.value = true;
  try {
    // 加载该医生该日期的排班
    const doctorSchedules = store.getSchedulesByDoctor(doctorId.value);
    schedules.value = doctorSchedules.filter(s => s.scheduleDate === selectedDate.value);
  } finally {
    schedulesLoading.value = false;
  }
};

const selectSchedule = (schedule: Schedule) => {
  if (schedule.status === ScheduleStatus.AVAILABLE) {
    selectedSchedule.value = schedule;
  }
};

const handleSubmit = async () => {
  if (!canBook.value || !selectedSchedule.value || !currentPatient.value || !doctor.value) {
    return;
  }

  submitting.value = true;
  try {
    store.createAppointment({
      patientId: currentPatient.value.id,
      patientName: currentPatient.value.name,
      doctorId: doctor.value.id,
      doctorName: doctor.value.name,
      scheduleId: selectedSchedule.value.id,
      appointmentDate: selectedSchedule.value.scheduleDate,
      appointmentTime: selectedSchedule.value.startTime,
    });
    message.success('预约成功！');
    router.push('/appointments');
  } catch (error: any) {
    message.error(error.message || '预约失败');
  } finally {
    submitting.value = false;
  }
};

const goBack = () => router.back();

onMounted(() => {
  if (!doctor.value) {
    message.error('医生不存在');
    router.push('/doctors');
  }
});
</script>

<style scoped>
.book-appointment-page {
  padding: 24px;
  max-width: 800px;
  margin: 0 auto;
}

.schedule-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin: 16px 0;
}

.schedule-card {
  cursor: pointer;
  transition: all 0.3s;
}

.schedule-card.selected {
  border-color: #1890ff;
  background-color: #e6f7ff;
}

.schedule-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.time-range {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 16px;
  font-weight: 500;
}

.slots {
  color: #666;
}

.confirm-section {
  margin-top: 24px;
}
</style>
