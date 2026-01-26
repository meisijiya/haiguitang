<script setup lang="ts">
import { ref, reactive } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

// 健康分析请求参数接口
export interface HealthRequest {
  /**
   * 年龄，整数
   */
  age: number
  /**
   * 编码方式，支持 text/json/markdown
   */
  encoding?: string
  /**
   * male 男，female 女
   */
  gender: string
  /**
   * 身高，单位 cm
   */
  height: number
  /**
   * 体重，单位 kg
   */
  weight: number
  [property: string]: any
}

// 健康分析响应接口
export interface HealthResponse {
  code: number
  data: Data
  message: string
  [property: string]: any
}

export interface Data {
  basic_info: BasicInfo
  bmi: Bmi
  body_fat: BodyFat
  body_surface_area: BodySurfaceArea
  disclaimer: string
  health_advice: HealthAdvice
  ideal_measurements: IdealMeasurements
  metabolism: Metabolism
  weight_assessment: WeightAssessment
  [property: string]: any
}

export interface BasicInfo {
  age: string
  age_desc: string
  gender: string
  gender_desc: string
  height: string
  height_desc: string
  weight: string
  weight_desc: string
  [property: string]: any
}

export interface Bmi {
  category: string
  category_desc: string
  evaluation: string
  evaluation_desc: string
  risk: string
  risk_desc: string
  value: number
  value_desc: string
  [property: string]: any
}

export interface BodyFat {
  category: string
  category_desc: string
  fat_weight: string
  fat_weight_desc: string
  lean_weight: string
  lean_weight_desc: string
  percentage: string
  percentage_desc: string
  [property: string]: any
}

export interface BodySurfaceArea {
  formula: string
  formula_desc: string
  value: string
  value_desc: string
  [property: string]: any
}

export interface HealthAdvice {
  daily_water_intake: string
  daily_water_intake_desc: string
  exercise_recommendation: string
  exercise_recommendation_desc: string
  health_tips: string[]
  health_tips_desc: string
  nutrition_advice: string
  nutrition_advice_desc: string
  [property: string]: any
}

export interface IdealMeasurements {
  chest: string
  chest_desc: string
  hip: string
  hip_desc: string
  note: string
  note_desc: string
  waist: string
  waist_desc: string
  [property: string]: any
}

export interface Metabolism {
  bmr: string
  bmr_desc: string
  recommended_calories: string
  recommended_calories_desc: string
  tdee: string
  tdee_desc: string
  weight_gain_calories: string
  weight_gain_calories_desc: string
  weight_loss_calories: string
  weight_loss_calories_desc: string
  [property: string]: any
}

export interface WeightAssessment {
  adjustment: string
  adjustment_desc: string
  ideal_weight_range: string
  ideal_weight_range_desc: string
  standard_weight: string
  standard_weight_desc: string
  status: string
  status_desc: string
  [property: string]: any
}

// 表单数据
const formData = reactive<HealthRequest>({
  age: 25,
  gender: 'male',
  height: 175,
  weight: 65
})

// 响应数据
const healthData = ref<Data | null>(null)
const loading = ref(false)

// 提交表单
const submitForm = async () => {
  // 验证表单
  if (!formData.age || !formData.gender || !formData.height || !formData.weight) {
    showToast({
      message: '请填写所有必填字段',
      type: 'fail',
      duration: 1500
    })
    return
  }

  if (formData.age < 0 || formData.age > 150) {
    showToast({
      message: '请输入有效的年龄',
      type: 'fail',
      duration: 1500
    })
    return
  }

  if (formData.height < 50 || formData.height > 250) {
    showToast({
      message: '请输入有效的身高',
      type: 'fail',
      duration: 1500
    })
    return
  }

  if (formData.weight < 10 || formData.weight > 300) {
    showToast({
      message: '请输入有效的体重',
      type: 'fail',
      duration: 1500
    })
    return
  }

  try {
    loading.value = true
    showToast({
      message: '正在分析...',
      type: 'loading',
      duration: 3000
    })

    const params = {
      age: formData.age,
      gender: formData.gender,
      height: formData.height,
      weight: formData.weight
    }
    // 调用API
    const response = await request.get<HealthResponse>('/v2/health', {
      params
    },'https://60s.viki.moe')

    if (response.code === 200 && response.data) {
      healthData.value = response.data
      showToast({
        message: '分析完成',
        type: 'success',
        duration: 1500
      })
    } else {
      showToast({
        message: response.message || '分析失败',
        type: 'fail',
        duration: 1500
      })
    }
  } catch (error) {
    console.error('健康分析失败:', error)
    showToast({
      message: '网络错误，请稍后重试',
      type: 'fail',
      duration: 1500
    })
  } finally {
    loading.value = false
  }
}

// 重置表单
const resetForm = () => {
  formData.age = 25
  formData.gender = 'male'
  formData.height = 175
  formData.weight = 65
  healthData.value = null
}

// 获取BMI分类颜色
const getBmiColor = (category: string) => {
  switch (category) {
    case 'underweight':
      return '#FFA500' // 橙色
    case 'normal':
      return '#52C41A' // 绿色
    case 'overweight':
      return '#FAAD14' // 黄色
    case 'obese':
      return '#F5222D' // 红色
    default:
      return '#1890FF' // 蓝色
  }
}
</script>

<template>
  <div class="health-container">
    <PageHeader title="身体健康分析" />
    
    <main class="health-content">
      <!-- 表单区域 -->
      <section class="form-section">
        <h2 class="section-title">请输入您的信息</h2>
        <form class="health-form">
          <div class="form-item">
            <label class="form-label">身高 (cm)</label>
            <div class="form-control">
              <van-field
                v-model.number="formData.height"
                type="number"
                placeholder="请输入身高"
                :min="50"
                :max="250"
                :step="1"
              />
            </div>
          </div>
          
          <div class="form-item">
            <label class="form-label">体重 (kg)</label>
            <div class="form-control">
              <van-field
                v-model.number="formData.weight"
                type="number"
                placeholder="请输入体重"
                :min="10"
                :max="300"
                :step="0.1"
              />
            </div>
          </div>
          
          <div class="form-item">
            <label class="form-label">年龄</label>
            <div class="form-control">
              <van-field
                v-model.number="formData.age"
                type="number"
                placeholder="请输入年龄"
                :min="0"
                :max="150"
                :step="1"
              />
            </div>
          </div>
          
          <div class="form-item">
            <label class="form-label">性别</label>
            <div class="form-control">
              <div class="gender-options">
                <div 
                  class="gender-option" 
                  :class="{ active: formData.gender === 'male' }"
                  @click="formData.gender = 'male'"
                >
                  男
                </div>
                <div 
                  class="gender-option" 
                  :class="{ active: formData.gender === 'female' }"
                  @click="formData.gender = 'female'"
                >
                  女
                </div>
              </div>
            </div>
          </div>
          
          <div class="form-buttons">
            <van-button 
              type="default" 
              class="reset-btn" 
              @click="resetForm"
            >
              重置
            </van-button>
            <van-button 
              type="primary" 
              class="submit-btn" 
              @click="submitForm"
              :loading="loading"
            >
              分析
            </van-button>
          </div>
        </form>
      </section>
      
      <!-- 结果区域 -->
      <section v-if="healthData" class="result-section">
        <h2 class="section-title">分析结果</h2>
        
        <!-- 基本信息 -->
        <div class="result-card">
          <h3 class="card-title">基本信息</h3>
          <div class="basic-info">
            <div class="info-item">
              <span class="info-label">年龄:</span>
              <span class="info-value">{{ healthData.basic_info.age }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">性别:</span>
              <span class="info-value">{{ healthData.basic_info.gender_desc }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">身高:</span>
              <span class="info-value">{{ healthData.basic_info.height }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">体重:</span>
              <span class="info-value">{{ healthData.basic_info.weight }}</span>
            </div>
          </div>
        </div>
        
        <!-- BMI 分析 -->
        <div class="result-card">
          <h3 class="card-title">BMI 分析</h3>
          <div class="bmi-info">
            <div class="bmi-value" :style="{ color: getBmiColor(healthData.bmi.category) }">
              {{ healthData.bmi.value.toFixed(1) }}
            </div>
            <div class="bmi-category" :style="{ color: getBmiColor(healthData.bmi.category) }">
              {{ healthData.bmi.category_desc }}
            </div>
            <div class="bmi-evaluation">
              {{ healthData.bmi.evaluation }}
            </div>
            <div class="bmi-risk">
              <span class="risk-label">健康风险:</span>
              <span class="risk-value">{{ healthData.bmi.risk_desc }}</span>
            </div>
          </div>
        </div>
        
        <!-- 体重评估 -->
        <div class="result-card">
          <h3 class="card-title">体重评估</h3>
          <div class="weight-info">
            <div class="info-item">
              <span class="info-label">标准体重:</span>
              <span class="info-value">{{ healthData.weight_assessment.standard_weight }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">理想体重范围:</span>
              <span class="info-value">{{ healthData.weight_assessment.ideal_weight_range }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">体重状态:</span>
              <span class="info-value">{{ healthData.weight_assessment.status_desc }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">调整建议:</span>
              <span class="info-value">{{ healthData.weight_assessment.adjustment }}</span>
            </div>
          </div>
        </div>
        
        <!-- 体脂率 -->
        <div class="result-card">
          <h3 class="card-title">体脂率</h3>
          <div class="fat-info">
            <div class="info-item">
              <span class="info-label">体脂率:</span>
              <span class="info-value">{{ healthData.body_fat.percentage }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">体脂状态:</span>
              <span class="info-value">{{ healthData.body_fat.category_desc }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">脂肪重量:</span>
              <span class="info-value">{{ healthData.body_fat.fat_weight }}</span>
            </div>
            <div class="info-item">
              <span class="info-label"> lean body mass:</span>
              <span class="info-value">{{ healthData.body_fat.lean_weight }}</span>
            </div>
          </div>
        </div>
        
        <!-- 新陈代谢 -->
        <div class="result-card">
          <h3 class="card-title">新陈代谢</h3>
          <div class="metabolism-info">
            <div class="info-item">
              <span class="info-label">基础代谢率 (BMR):</span>
              <span class="info-value">{{ healthData.metabolism.bmr }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">总消耗热量 (TDEE):</span>
              <span class="info-value">{{ healthData.metabolism.tdee }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">推荐每日热量:</span>
              <span class="info-value">{{ healthData.metabolism.recommended_calories }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">增重所需热量:</span>
              <span class="info-value">{{ healthData.metabolism.weight_gain_calories }}</span>
            </div>
            <div class="info-item">
              <span class="info-label">减重所需热量:</span>
              <span class="info-value">{{ healthData.metabolism.weight_loss_calories }}</span>
            </div>
          </div>
        </div>
        
        <!-- 健康建议 -->
        <div class="result-card">
          <h3 class="card-title">健康建议</h3>
          <div class="advice-info">
            <div class="advice-item">
              <h4 class="advice-subtitle">每日饮水量</h4>
              <p class="advice-content">{{ healthData.health_advice.daily_water_intake }}</p>
            </div>
            <div class="advice-item">
              <h4 class="advice-subtitle">运动建议</h4>
              <p class="advice-content">{{ healthData.health_advice.exercise_recommendation }}</p>
            </div>
            <div class="advice-item">
              <h4 class="advice-subtitle">营养建议</h4>
              <p class="advice-content">{{ healthData.health_advice.nutrition_advice }}</p>
            </div>
            <div class="advice-item">
              <h4 class="advice-subtitle">健康小贴士</h4>
              <ul class="health-tips">
                <li v-for="(tip, index) in healthData.health_advice.health_tips" :key="index">
                  {{ tip }}
                </li>
              </ul>
            </div>
          </div>
        </div>
        
        <!-- 免责声明 -->
        <div class="disclaimer">
          <p>{{ healthData.disclaimer }}</p>
        </div>
      </section>
    </main>
  </div>
</template>

<style scoped>
.health-container {
  padding-bottom: 60px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

.health-content {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 表单区域 */
.form-section {
  background-color: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 20px 0;
  text-align: center;
}

.health-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: #323233;
}

.form-control {
  width: 100%;
}

.gender-options {
  display: flex;
  gap: 12px;
}

.gender-option {
  flex: 1;
  padding: 12px 24px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 14px;
  color: #646566;
  background-color: white;
}

.gender-option:hover {
  border-color: #1890FF;
  background-color: #f0f8ff;
}

.gender-option.active {
  border-color: #1890FF;
  background-color: #1890FF;
  color: white;
  font-weight: 500;
}

.form-buttons {
  display: flex;
  gap: 12px;
  margin-top: 16px;
}

.reset-btn {
  flex: 1;
}

.submit-btn {
  flex: 2;
}

/* 结果区域 */
.result-section {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.result-card {
  background-color: white;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

/* 基本信息 */
.basic-info {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 12px;
}

.info-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.info-label {
  font-size: 13px;
  color: #646566;
}

.info-value {
  font-size: 15px;
  font-weight: 500;
  color: #323233;
}

/* BMI 信息 */
.bmi-info {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background-color: #f9f9f9;
  border-radius: 12px;
}

.bmi-value {
  font-size: 48px;
  font-weight: 700;
  line-height: 1;
}

.bmi-category {
  font-size: 18px;
  font-weight: 600;
}

.bmi-evaluation {
  font-size: 14px;
  color: #646566;
  text-align: center;
  max-width: 90%;
}

.bmi-risk {
  width: 100%;
  display: flex;
  justify-content: space-between;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
  margin-top: 8px;
}

.risk-label {
  font-size: 13px;
  color: #646566;
}

.risk-value {
  font-size: 13px;
  font-weight: 500;
  color: #323233;
}

/* 体重信息 */
.weight-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* 体脂信息 */
.fat-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* 新陈代谢信息 */
.metabolism-info {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

/* 健康建议 */
.advice-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.advice-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.advice-subtitle {
  font-size: 14px;
  font-weight: 600;
  color: #323233;
  margin: 0;
}

.advice-content {
  font-size: 14px;
  color: #646566;
  line-height: 1.5;
  margin: 0;
}

.health-tips {
  font-size: 14px;
  color: #646566;
  line-height: 1.5;
  margin: 0;
  padding-left: 20px;
}

.health-tips li {
  margin-bottom: 8px;
}

/* 免责声明 */
.disclaimer {
  background-color: #f0f2f5;
  border-radius: 12px;
  padding: 16px;
  margin-top: 8px;
}

.disclaimer p {
  font-size: 12px;
  color: #969799;
  line-height: 1.4;
  margin: 0;
  text-align: center;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .health-content {
    padding: 16px;
    gap: 20px;
  }
  
  .form-section {
    padding: 20px;
  }
  
  .section-title {
    font-size: 16px;
    margin-bottom: 16px;
  }
  
  .result-card {
    padding: 16px;
  }
  
  .card-title {
    font-size: 15px;
  }
  
  .basic-info {
    grid-template-columns: 1fr;
  }
  
  .bmi-value {
    font-size: 40px;
  }
  
  .bmi-category {
    font-size: 16px;
  }
}
</style>