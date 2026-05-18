import { reactive } from 'vue';
import doctorData from '../data/doctor-user-list.json';
import patientData from '../data/patient-user.json';
import questionData from '../data/question-list.json';
import scheduleData from '../data/schedule-list.json';
import appointmentData from '../data/appointment-list.json';

export interface Doctor {
  id: string;
  username: string;
  password: string;
  name: string;
  title: string;
  department: string;
  avatar: string;
  experience: string;
  specialties: string[];
  isActive: boolean;
}

export interface Patient {
  id: string;
  name: string;
  birthday: string;
  phone: string;
  gender: string;
}

export interface Question {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  question: string;
  submitTime: string;
  status: 'pending' | 'answered';
  answer: string | null;
  answerTime: string | null;
}

// ==================== 预约挂号相关类型 ====================

/**
 * 门诊排班状态枚举
 */
export enum ScheduleStatus {
  AVAILABLE = 'available',  // 可预约
  FULL = 'full',           // 已满员
  CLOSED = 'closed'        // 已关闭
}

/**
 * 预约状态枚举
 */
export enum AppointmentStatus {
  PENDING = 'pending',     // 待确认
  CONFIRMED = 'confirmed',  // 已确认
  CANCELLED = 'cancelled', // 已取消
  COMPLETED = 'completed'  // 已完成
}

/**
 * 门诊排班接口
 * 用于管理医生的线下门诊时间安排
 */
export interface Schedule {
  id: string;                    // 排班唯一标识，格式：sch + 序号
  doctorId: string;              // 医生ID
  doctorName: string;            // 医生姓名
  scheduleDate: string;          // 排班日期 YYYY-MM-DD
  startTime: string;             // 开始时间 HH:mm
  endTime: string;              // 结束时间 HH:mm
  maxAppointments: number;      // 最大预约名额
  bookedCount: number;          // 已预约人数
  status: ScheduleStatus;       // 排班状态
  createdAt: string;             // 创建时间
  updatedAt: string;             // 更新时间
}

/**
 * 预约记录接口
 * 用于记录患者的预约信息
 */
export interface Appointment {
  id: string;                    // 预约唯一标识，格式：apt + 序号
  patientId: string;             // 患者ID
  patientName: string;           // 患者姓名
  doctorId: string;              // 医生ID
  doctorName: string;            // 医生姓名
  scheduleId: string;            // 关联排班ID
  appointmentDate: string;       // 预约日期 YYYY-MM-DD
  appointmentTime: string;       // 预约时间 HH:mm
  status: AppointmentStatus;     // 预约状态
  createdAt: string;             // 创建时间
  cancelledAt?: string;          // 取消时间
  cancelReason?: string;         // 取消原因
}

interface State {
  doctors: Doctor[];
  patients: Patient[];
  questions: Question[];
  schedules: Schedule[];
  appointments: Appointment[];
  currentDoctor: Doctor | null;
  currentPatient: Patient | null;
  currentSchedule: Schedule | null; // 当前选中的排班
}

const state = reactive<State>({
  doctors: doctorData as Doctor[],
  patients: patientData as Patient[],
  questions: questionData as Question[],
  schedules: scheduleData as Schedule[],
  appointments: appointmentData as Appointment[],
  currentDoctor: null,
  currentPatient: null,
  currentSchedule: null,
});

export const store = {
  state,

  loginDoctor(username: string, password: string): Doctor | null {
    const doctor = state.doctors.find(
      d => d.username === username && d.password === password
    );
    if (doctor) {
      state.currentDoctor = doctor;
      return doctor;
    }
    return null;
  },

  logoutDoctor() {
    state.currentDoctor = null;
  },

  verifyPatient(name: string, birthday: string): Patient {
    let patient = state.patients.find(
      p => p.name === name && p.birthday === birthday
    );

    if (!patient) {
      patient = {
        id: `patient${Date.now()}`,
        name,
        birthday,
        phone: '',
        gender: '',
      };
      state.patients.push(patient);
    }

    state.currentPatient = patient;
    return patient;
  },

  logoutPatient() {
    state.currentPatient = null;
  },

  getQuestionsByDoctor(doctorId: string): Question[] {
    return state.questions.filter(q => q.doctorId === doctorId);
  },

  getQuestionsByPatient(patientId: string): Question[] {
    return state.questions.filter(q => q.patientId === patientId);
  },

  addQuestion(question: Omit<Question, 'id' | 'submitTime' | 'status' | 'answer' | 'answerTime'>): Question {
    const newQuestion: Question = {
      ...question,
      id: `q${Date.now()}`,
      submitTime: new Date().toISOString(),
      status: 'pending',
      answer: null,
      answerTime: null,
    };
    state.questions.push(newQuestion);
    return newQuestion;
  },

  answerQuestion(questionId: string, answer: string) {
    const question = state.questions.find(q => q.id === questionId);
    if (question) {
      question.status = 'answered';
      question.answer = answer;
      question.answerTime = new Date().toISOString();
    }
  },

  markQuestionAsAnswered(questionId: string) {
    const question = state.questions.find(q => q.id === questionId);
    if (question) {
      question.status = 'answered';
      question.answer = '已口述解答';
      question.answerTime = new Date().toISOString();
    }
  },

  getDoctorByUsername(username: string): Doctor | undefined {
    return state.doctors.find(d => d.username === username);
  },

  getActiveDoctors(): Doctor[] {
    return state.doctors.filter(d => d.isActive);
  },

  getStatistics() {
    const totalDoctors = state.doctors.length;
    const totalQuestions = state.questions.length;
    const activeSessions = state.questions.filter(q => q.status === 'pending').length;
    const totalSessions = state.doctors.filter(d => d.isActive).length;

    return {
      totalDoctors,
      totalQuestions,
      activeSessions,
      totalSessions,
    };
  },

  // ==================== 预约挂号相关方法 ====================

  /**
   * 获取医生的门诊排班
   */
  getSchedulesByDoctor(doctorId: string): Schedule[] {
    return state.schedules.filter(s => s.doctorId === doctorId);
  },

  /**
   * 获取可预约的排班
   */
  getAvailableSchedules(): Schedule[] {
    return state.schedules.filter(s => s.status === ScheduleStatus.AVAILABLE);
  },

  /**
   * 根据日期获取排班
   */
  getSchedulesByDate(date: string): Schedule[] {
    return state.schedules.filter(s => s.scheduleDate === date);
  },

  /**
   * 添加门诊排班
   */
  addSchedule(schedule: Omit<Schedule, 'id' | 'createdAt' | 'updatedAt' | 'bookedCount'>): Schedule {
    const newSchedule: Schedule = {
      ...schedule,
      id: `sch${Date.now()}`,
      bookedCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    state.schedules.push(newSchedule);
    return newSchedule;
  },

  /**
   * 更新排班状态
   */
  updateScheduleStatus(scheduleId: string, status: ScheduleStatus) {
    const schedule = state.schedules.find(s => s.id === scheduleId);
    if (schedule) {
      schedule.status = status;
      schedule.updatedAt = new Date().toISOString();
    }
  },

  /**
   * 更新排班信息
   */
  updateSchedule(scheduleId: string, updates: Partial<Schedule>) {
    const schedule = state.schedules.find(s => s.id === scheduleId);
    if (schedule) {
      Object.assign(schedule, updates);
      schedule.updatedAt = new Date().toISOString();
      // 如果更新了已预约人数，检查是否需要更新状态
      if (updates.bookedCount !== undefined) {
        if (schedule.bookedCount >= schedule.maxAppointments) {
          schedule.status = ScheduleStatus.FULL;
        } else if (schedule.status === ScheduleStatus.FULL) {
          schedule.status = ScheduleStatus.AVAILABLE;
        }
      }
    }
  },

  /**
   * 删除排班
   */
  deleteSchedule(scheduleId: string) {
    const index = state.schedules.findIndex(s => s.id === scheduleId);
    if (index !== -1) {
      state.schedules.splice(index, 1);
    }
  },

  /**
   * 增加排班已预约人数
   */
  incrementBookedCount(scheduleId: string) {
    const schedule = state.schedules.find(s => s.id === scheduleId);
    if (schedule) {
      schedule.bookedCount++;
      if (schedule.bookedCount >= schedule.maxAppointments) {
        schedule.status = ScheduleStatus.FULL;
      }
      schedule.updatedAt = new Date().toISOString();
    }
  },

  /**
   * 减少排班已预约人数
   */
  decrementBookedCount(scheduleId: string) {
    const schedule = state.schedules.find(s => s.id === scheduleId);
    if (schedule && schedule.bookedCount > 0) {
      schedule.bookedCount--;
      if (schedule.status === ScheduleStatus.FULL && schedule.bookedCount < schedule.maxAppointments) {
        schedule.status = ScheduleStatus.AVAILABLE;
      }
      schedule.updatedAt = new Date().toISOString();
    }
  },

  /**
   * 获取患者的预约记录
   */
  getAppointmentsByPatient(patientId: string): Appointment[] {
    return state.appointments.filter(a => a.patientId === patientId);
  },

  /**
   * 获取医生的预约记录
   */
  getAppointmentsByDoctor(doctorId: string): Appointment[] {
    return state.appointments.filter(a => a.doctorId === doctorId);
  },

  /**
   * 根据排班获取预约记录
   */
  getAppointmentsBySchedule(scheduleId: string): Appointment[] {
    return state.appointments.filter(a => a.scheduleId === scheduleId);
  },

  /**
   * 获取排班的有效预约数量（不含已取消的）
   */
  getAppointmentCount(scheduleId: string): number {
    return state.appointments.filter(
      a => a.scheduleId === scheduleId && a.status !== AppointmentStatus.CANCELLED
    ).length;
  },

  /**
   * 创建预约
   * @throws 排班不存在、不可预约或名额已满时抛出错误
   */
  createAppointment(appointment: Omit<Appointment, 'id' | 'createdAt' | 'status'>): Appointment {
    // 检查排班是否存在
    const schedule = state.schedules.find(s => s.id === appointment.scheduleId);
    if (!schedule) {
      throw new Error('排班不存在');
    }

    // 检查排班状态
    if (schedule.status === ScheduleStatus.CLOSED) {
      throw new Error('该排班已关闭');
    }
    if (schedule.status === ScheduleStatus.FULL) {
      throw new Error('该排班预约已满');
    }

    // 创建预约
    const newAppointment: Appointment = {
      ...appointment,
      id: `apt${Date.now()}`,
      status: AppointmentStatus.PENDING,
      createdAt: new Date().toISOString(),
    };
    state.appointments.push(newAppointment);

    // 更新排班的已预约人数
    this.incrementBookedCount(appointment.scheduleId);
    return newAppointment;
  },

  /**
   * 确认预约
   */
  confirmAppointment(appointmentId: string) {
    const appointment = state.appointments.find(a => a.id === appointmentId);
    if (appointment) {
      appointment.status = AppointmentStatus.CONFIRMED;
    }
  },

  /**
   * 取消预约
   * @throws 已取消或已完成的预约不能再次取消
   */
  cancelAppointment(appointmentId: string, reason?: string) {
    const appointment = state.appointments.find(a => a.id === appointmentId);
    if (!appointment) {
      throw new Error('预约不存在');
    }
    if (appointment.status === AppointmentStatus.CANCELLED) {
      throw new Error('该预约已取消');
    }
    if (appointment.status === AppointmentStatus.COMPLETED) {
      throw new Error('已完成的预约不能取消');
    }

    appointment.status = AppointmentStatus.CANCELLED;
    appointment.cancelledAt = new Date().toISOString();
    appointment.cancelReason = reason;
    // 减少排班的已预约人数
    this.decrementBookedCount(appointment.scheduleId);
  },

  /**
   * 完成预约
   */
  completeAppointment(appointmentId: string) {
    const appointment = state.appointments.find(a => a.id === appointmentId);
    if (appointment) {
      appointment.status = AppointmentStatus.COMPLETED;
      appointment.updatedAt = new Date().toISOString();
    }
  },

  /**
   * 获取预约统计数据
   */
  getAppointmentStatistics(doctorId?: string) {
    const appointments = doctorId
      ? state.appointments.filter(a => a.doctorId === doctorId)
      : state.appointments;

    return {
      total: appointments.length,
      pending: appointments.filter(a => a.status === AppointmentStatus.PENDING).length,
      confirmed: appointments.filter(a => a.status === AppointmentStatus.CONFIRMED).length,
      cancelled: appointments.filter(a => a.status === AppointmentStatus.CANCELLED).length,
      completed: appointments.filter(a => a.status === AppointmentStatus.COMPLETED).length,
    };
  },
};
