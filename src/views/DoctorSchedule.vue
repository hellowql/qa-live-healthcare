<template>
  <div class="doctor-schedule-page">
    <a-card title="门诊排班管理">
      <template #extra>
        <a-button type="primary" @click="showAddModal = true">
          <template #icon><PlusOutlined /></template>
          添加排班
        </a-button>
      </template>

      <a-spin :spinning="loading">
        <a-empty v-if="!currentDoctor" description="请先登录">
          <template #extra>
            <a-button type="primary" @click="goLogin">去登录</a-button>
          </template>
        </a-empty>
        <div v-else>
          <a-alert
            :message="`当前医生：${currentDoctor.name}`"
            type="info"
            show-icon
            style="margin-bottom: 16px"
          />

          <!-- 日历视图 -->
          <a-calendar v-model:value="calendarValue" @select="onSelectDate">
            <template #dateCellRender="{ current }">
              <div class="date-cell">
                <div
                  v-for="schedule in getSchedulesByDate(current.format('YYYY-MM-DD'))"
                  :key="schedule.id"
                  class="schedule-item"
                  :class="getScheduleClass(schedule)"
                  @click.stop="editSchedule(schedule)"
                >
                  <span>{{ schedule.startTime }}-{{ schedule.endTime }}</span>
                  <span class="slots">{{ schedule.bookedCount }}/{{ schedule.maxAppointments }}</span>
                </div>
              </div>
            </template>
          </a-calendar>
        </div>
      </a-spin>
    </a-card>

    <!-- 添加/编辑排班弹窗 -->
    <a-modal
      v-model:open="showAddModal"
      :title="editingSchedule ? '编辑排班' : '添加排班'"
      @ok="handleSave"
      @cancel="closeModal"
    >
      <a-form
        ref="formRef"
        :model="formState"
        :label-col="{ span: 6 }"
        :wrapper-col="{ span: 16 }"
      >
        <a-form-item label="排班日期" name="scheduleDate">
          <a-date-picker
            v-model:value="formState.scheduleDate"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="开始时间" name="startTime">
          <a-time-picker
            v-model:value="formState.startTime"
            format="HH:mm"
            value-format="HH:mm"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="结束时间" name="endTime">
          <a-time-picker
            v-model:value="formState.endTime"
            format="HH:mm"
            value-format="HH:mm"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="预约名额" name="maxAppointments">
          <a-input-number
            v-model:value="formState.maxAppointments"
            :min="1"
            :max="100"
            style="width: 100%"
          />
        </a-form-item>
        <a-form-item label="状态" name="status">
          <a-select v-model:value="formState.status">
            <a-select-option :value="ScheduleStatus.AVAILABLE">可预约</a-select-option>
            <a-select-option :value="ScheduleStatus.CLOSED">已关闭</a-select-option>
          </a-select>
        </a-form-item>
      </a-form>
    </a-modal>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { message } from 'ant-design-vue';
import { PlusOutlined } from '@ant-design/icons-vue';
import dayjs from 'dayjs';
import { store, Schedule, ScheduleStatus } from '../store';

const router = useRouter();

const loading = ref(false);
const showAddModal = ref(false);
const editingSchedule = ref<Schedule | null>(null);
const calendarValue = ref(dayjs());
const formRef = ref();

const currentDoctor = computed(() => store.state.currentDoctor);

const formState = reactive({
  scheduleDate: '',
  startTime: '',
  endTime: '',
  maxAppointments: 10,
  status: ScheduleStatus.AVAILABLE,
});

const getSchedulesByDate = (date: string) => {
  if (!currentDoctor.value) return [];
  return store.getSchedulesByDoctor(currentDoctor.value.id)
    .filter(s => s.scheduleDate === date);
};

const getScheduleClass = (schedule: Schedule) => {
  if (schedule.status === ScheduleStatus.FULL) return 'full';
  if (schedule.status === ScheduleStatus.CLOSED) return 'closed';
  return 'available';
};

const onSelectDate = (date: dayjs.Dayjs) => {
  calendarValue.value = date;
};

const editSchedule = (schedule: Schedule) => {
  editingSchedule.value = schedule;
  formState.scheduleDate = schedule.scheduleDate;
  formState.startTime = schedule.startTime;
  formState.endTime = schedule.endTime;
  formState.maxAppointments = schedule.maxAppointments;
  formState.status = schedule.status;
  showAddModal.value = true;
};

const closeModal = () => {
  showAddModal.value = false;
  editingSchedule.value = null;
  formRef.value?.resetFields();
};

const handleSave = async () => {
  try {
    await formRef.value?.validate();

    if (!currentDoctor.value) return;

    if (editingSchedule.value) {
      store.updateSchedule(editingSchedule.value.id, {
        scheduleDate: formState.scheduleDate,
        startTime: formState.startTime,
        endTime: formState.endTime,
        maxAppointments: formState.maxAppointments,
        status: formState.status,
      });
      message.success('排班已更新');
    } else {
      store.addSchedule({
        doctorId: currentDoctor.value.id,
        doctorName: currentDoctor.value.name,
        scheduleDate: formState.scheduleDate,
        startTime: formState.startTime,
        endTime: formState.endTime,
        maxAppointments: formState.maxAppointments,
        status: formState.status,
      });
      message.success('排班已添加');
    }

    closeModal();
  } catch (error) {
    // 验证失败
  }
};

const goLogin = () => router.push('/doctor/login');

onMounted(() => {
  if (!currentDoctor.value) {
    message.info('请先登录医生账号');
  }
});
</script>

<style scoped>
.doctor-schedule-page {
  padding: 24px;
}

.date-cell {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.schedule-item {
  padding: 2px 4px;
  border-radius: 2px;
  font-size: 10px;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
}

.schedule-item.available {
  background-color: #d9f7be;
  color: #52c41a;
}

.schedule-item.full {
  background-color: #fff1f0;
  color: #ff4d4f;
}

.schedule-item.closed {
  background-color: #f5f5f5;
  color: #999;
}

.schedule-item .slots {
  opacity: 0.8;
}
</style>
