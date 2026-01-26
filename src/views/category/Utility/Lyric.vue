<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

// 定义请求参数类型
export interface ApifoxModel {
  /**
   * 是否展示 词、曲 等附加信息，默认不展示。若需要展示，可设为 false
   */
  clean?: string;
  /**
   * 编码方式，支持 text/json/markdown
   */
  encoding?: string;
  /**
   * 歌曲名称
   */
  query: string;
  [property: string]: any;
}

// 定义响应数据类型
export interface ResponseModel {
  code: number;
  data: Data;
  message: string;
  [property: string]: any;
}

export interface Data {
  album: string;
  artists: string[];
  formatted: string;
  lyrics: Lyric[];
  offset: number;
  raw_lyric: string;
  title: string;
  [property: string]: any;
}

export interface Lyric {
  label: string;
  lyric: string;
  ms: number;
  time: string;
  [property: string]: any;
}

// 加载状态
const loading = ref(false)
// 歌词数据
const lyricData = ref<Data | null>(null)
// 错误信息
const error = ref<string>('')
// 内容加载完成状态（用于动画效果）
const isContentLoaded = ref(false)
// 歌曲名称输入
const songInput = ref('')
// 是否展示附加信息
const showAdditionalInfo = ref(false)
// 热门歌曲列表
const hotSongs = [
  '一二布布加加加','老婆最大','爱你一万年'
]

/**
 * 搜索歌词
 */
const searchLyric = async () => {
  if (!songInput.value.trim()) {
    showToast({
      message: '请输入歌曲名称',
      type: 'fail',
      duration: 1500
    })
    return
  }

  try {
    loading.value = true
    error.value = ''
    isContentLoaded.value = false
    
    // 构建请求参数
    const params = {
      query: songInput.value.trim(),
      encoding: 'json',
      clean: showAdditionalInfo.value ? 'false' : 'true'
    }
    
    // 发送请求
    const response = await request.get<ResponseModel>(
      '/v2/lyric',
      { params },
      'https://60s.viki.moe'
    )
    
    if (response.code === 200) {
      lyricData.value = response.data
      // 延迟设置内容加载完成状态，以显示动画效果
      setTimeout(() => {
        isContentLoaded.value = true
      }, 100)
    } else {
      error.value = response.message || '获取歌词失败'
      showToast({
        message: error.value,
        type: 'fail',
        duration: 1500
      })
    }
  } catch (err: any) {
    console.error('搜索歌词失败:', err)
    error.value = err.message || '网络错误，请稍后重试'
    showToast({
      message: error.value,
      type: 'fail',
      duration: 1500
    })
  } finally {
    loading.value = false
  }
}

/**
 * 选择热门歌曲
 */
const selectHotSong = (song: string) => {
  songInput.value = song
  searchLyric()
}

/**
 * 打开原文链接
 */
const openSourceLink = () => {
  window.open('https://60s.viki.moe', '_blank')
}

// 页面加载时初始化
onMounted(() => {
  // 初始状态无需加载数据
})

</script>

<template>
  <div class="lyric-container">
    <!-- 页面标题 -->
    <PageHeader title="歌词搜索" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 搜索区域 -->
      <div class="search-section">
        <van-field
          v-model="songInput"
          placeholder="请输入歌曲名称"
          clearable
          @keyup.enter="searchLyric"
        />
        <van-button type="primary" size="small" @click="searchLyric" :loading="loading">
          搜索
        </van-button>
      </div>
      
      <!-- 设置区域 -->
      <div class="settings-section">
        <div class="switch-with-labels">
          <span class="label-text">{{ showAdditionalInfo ? '展示附加信息' : '简洁模式' }}</span>
          <van-switch
            v-model="showAdditionalInfo"
            @change="lyricData && searchLyric()"
          />
        </div>
      </div>
      
      <!-- 热门歌曲 -->
      <div class="hot-songs-section">
        <h3 class="section-subtitle">热门歌曲</h3>
        <div class="hot-songs">
          <van-tag 
            v-for="song in hotSongs" 
            :key="song"
            @click="selectHotSong(song)"
            class="hot-song-tag"
          >
            {{ song }}
          </van-tag>
        </div>
      </div>
      
      <!-- 错误状态 -->
      <div v-if="error" class="error-state">
        <van-icon name="warning" size="48" color="#ff4d4f" />
        <p>{{ error }}</p>
        <van-button type="primary" size="small" @click="searchLyric">重新搜索</van-button>
      </div>
      
      <!-- 数据展示 -->
      <div v-else-if="lyricData" class="lyric-content">
        <!-- 歌曲信息 -->
        <div class="section song-info-section" :class="{ 'fade-in': isContentLoaded }">
          <div class="song-info">
            <h2 class="song-title">{{ lyricData.title }}</h2>
            <div class="song-artists">
              <span v-for="(artist, index) in lyricData.artists" :key="index" class="artist">
                {{ artist }}{{ index < lyricData.artists.length - 1 ? ' / ' : '' }}
              </span>
            </div>
            <div class="song-album">
              <span class="label">专辑：</span>
              <span class="value">{{ lyricData.album }}</span>
            </div>
          </div>
        </div>
        
        <!-- 歌词展示 -->
        <div class="section lyric-section" :class="{ 'fade-in': isContentLoaded }">
          <h2 class="section-title">歌词</h2>
          <div class="lyric-list">
            <div v-for="(item, index) in lyricData.lyrics" :key="index" class="lyric-item">
              <div class="lyric-time">{{ item.time }}</div>
              <div class="lyric-content">
                <span v-if="item.label" class="lyric-label">{{ item.label }}：</span>
                <span class="lyric-text">{{ item.lyric }}</span>
              </div>
            </div>
          </div>
        </div>
        
        <!-- 原文跳转 -->
        <div class="source-link" :class="{ 'fade-in': isContentLoaded }">
          <van-button type="default" size="small" @click="openSourceLink">
            查看原文
          </van-button>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.lyric-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

/* 主内容区 */
.content-area {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

/* 搜索区域 */
.search-section {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
  align-items: end;
}

.search-section .van-field {
  flex: 1;
}

/* 设置区域 */
.settings-section {
  margin-bottom: 20px;
  padding: 16px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.switch-with-labels {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.label-text {
  margin-right: 10px;
  font-size: 14px;
  color: #323233;
}

/* 热门歌曲区域 */
.hot-songs-section {
  margin-bottom: 24px;
}

.section-subtitle {
  font-size: 14px;
  font-weight: 600;
  color: #646566;
  margin: 0 0 12px 0;
}

.hot-songs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.hot-song-tag {
  cursor: pointer;
  transition: all 0.3s ease;
}

.hot-song-tag:hover {
  transform: translateY(-2px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

/* 错误状态 */
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 40vh;
  gap: 16px;
  text-align: center;
  background-color: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.error-state p {
  font-size: 14px;
  color: #646566;
  margin: 0;
}

/* 歌词内容 */
.lyric-content {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* 通用区块样式 */
.section {
  background-color: white;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease;
}

.section.fade-in {
  opacity: 1;
  transform: translateY(0);
}

.section-title {
  font-size: 16px;
  font-weight: 600;
  color: #323233;
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

/* 歌曲信息 */
.song-info-section {
  background: linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%);
  color: white;
  text-align: center;
}

.song-info {
  padding: 24px;
}

.song-title {
  font-size: 24px;
  font-weight: 700;
  margin: 0 0 12px 0;
}

.song-artists {
  font-size: 16px;
  margin-bottom: 12px;
  opacity: 0.9;
}

.artist {
  margin: 0 4px;
}

.song-album {
  font-size: 14px;
  opacity: 0.8;
}

.song-album .label {
  font-weight: 500;
}

/* 歌词列表 */
.lyric-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 8px;
}

.lyric-item {
  display: flex;
  gap: 16px;
  padding: 12px;
  background-color: #f8f8f8;
  border-radius: 8px;
  transition: all 0.3s ease;
  border-left: 3px solid transparent;
}

.lyric-item:hover {
  background-color: #f0f0f0;
  transform: translateX(4px);
  border-left-color: #ff7e5f;
}

.lyric-time {
  font-size: 12px;
  color: #969799;
  min-width: 60px;
  display: flex;
  align-items: center;
}

.lyric-content {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
}

.lyric-label {
  font-size: 12px;
  color: #ff7e5f;
  font-weight: 600;
  min-width: 40px;
}

.lyric-text {
  font-size: 14px;
  color: #323233;
  line-height: 1.4;
  flex: 1;
}

/* 原文跳转 */
.source-link {
  margin-top: 20px;
  text-align: center;
  opacity: 0;
  transform: translateY(20px);
  transition: all 0.6s ease;
}

.source-link.fade-in {
  opacity: 1;
  transform: translateY(0);
}

/* 滚动条样式 */
.lyric-list::-webkit-scrollbar {
  width: 6px;
}

.lyric-list::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.lyric-list::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.lyric-list::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .content-area {
    padding: 16px;
  }
  
  .section {
    padding: 16px;
  }
  
  .song-info {
    padding: 20px;
  }
  
  .song-title {
    font-size: 20px;
  }
  
  .lyric-item {
    flex-direction: column;
    gap: 8px;
    padding: 12px;
  }
  
  .lyric-time {
    min-width: auto;
  }
  
  .lyric-content {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }
  
  .lyric-label {
    min-width: auto;
  }
  
  .hot-songs {
    justify-content: center;
  }
}
</style>