<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast } from 'vant'
import { request } from '../../../utils/axios'
import PageHeader from '../../../components/PageHeader.vue'

const loading = ref(true)
const musicData = ref<any>(null)
const error = ref<string>('')

// 获取随机歌曲数据
const fetchRandomMusic = async () => {
  try {
    loading.value = true
    const response = await request.get<any>('/v2/changya',{},'https://60s.viki.moe')
    
    if (response.code === 200) {
      musicData.value = response.data
    } else {
      error.value = '获取数据失败'
      showToast({
        message: '获取数据失败',
        type: 'fail'
      })
    }
  } catch (err) {
    console.error('获取随机歌曲失败:', err)
    error.value = '网络错误，请稍后重试'
    showToast({
      message: '网络错误，请稍后重试',
      type: 'fail'
    })
  } finally {
    loading.value = false
  }
}

// 页面加载时获取数据
onMounted(() => {
  fetchRandomMusic()
})
</script>

<template>
  <div class="random-music-container">
    <!-- 页面标题 -->
    <PageHeader title="随机歌曲" />
    
    <!-- 主内容区 -->
    <main class="content-area">
      <!-- 加载状态 -->
      <div v-if="loading" class="loading-state">
        <van-loading type="spinner" color="#1989fa" />
        <p>正在加载随机歌曲...</p>
      </div>
      
      <!-- 错误状态 -->
      <div v-else-if="error" class="error-state">
        <van-icon name="warning" size="48" color="#ff4d4f" />
        <p>{{ error }}</p>
        <van-button type="primary" size="small" @click="fetchRandomMusic">重新加载</van-button>
      </div>
      
      <!-- 数据展示 -->
      <div v-else-if="musicData" class="music-content">
        <div style="display: flex;  justify-content: space-between;">
            <div class="user-info">
            <img :src="musicData.user.avatar_url" alt="用户头像" class="avatar" />
            <div class="nickname">{{ musicData.user.nickname }}</div>
            <!-- <div class="gender">{{ musicData.user.gender === 'male' ? '男' : musicData.user.gender === 'female' ? '女' : '未知' }}</div> -->
          </div>
          <div class="song-info">
            <div class="song-name">{{ musicData.song.name }}</div>
            <div class="singer">{{ musicData.song.singer }}</div>
          </div>
        </div>
        

        
        <div class="lyrics-container">
          <div class="lyrics-content">
            <div 
              v-for="(line, index) in musicData.song.lyrics" 
              :key="index" 
              class="lyrics-line"
            >
              {{ line }}
            </div>
          </div>
        </div>

                
        <div class="audio-player">
          <audio controls :src="musicData.audio.url" class="audio-control">
            您的浏览器不支持音频播放
          </audio>
        </div>
        
        <div class="music-actions">
          <van-button type="primary" size="large" @click="fetchRandomMusic">
            换一首
          </van-button>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.random-music-container {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  flex-direction: column;
  background-color: #f5f5f5;
}

/* 页面标题 */
.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  background-color: white;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  position: sticky;
  top: 0;
  z-index: 10;
}

.back-button {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: #f5f5f5;
  cursor: pointer;
  transition: all 0.3s ease;
}

.back-button:hover {
  background-color: #e0e0e0;
}

.page-header h1 {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
  margin: 0;
}

.placeholder {
  width: 40px;
}

/* 主内容区 */
.content-area {
  flex: 1;
  overflow-y: auto;
  padding: 0px 75px 16px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

/* 加载状态 */
.loading-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 60vh;
  gap: 16px;
}

.loading-state p {
  font-size: 14px;
  color: #646566;
  margin: 0;
}

/* 错误状态 */
.error-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 60vh;
  gap: 16px;
  text-align: center;
}

.error-state p {
  font-size: 14px;
  color: #646566;
  margin: 0;
}

/* 歌曲内容 */
.music-content {
  background-color: white;
  border-radius: 16px;
  padding: 32px ;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.08);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 32px;
}

/* 用户信息 */
.user-info {
  text-align: left;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
  width: 45%;
}

.avatar {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  object-fit: cover;
  border: 3px solid #f0f0f0;
}

.nickname {
  font-size: 18px;
  font-weight: 600;
  color: #323233;
}

.gender {
  font-size: 14px;
  color: #646566;
}

/* 歌曲信息 */
.song-info {
  text-align: right;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 8px;
  width: 45%;
}

.song-name {
  font-size: 24px;
  font-weight: 700;
  color: #323233;
  line-height: 1.3;
}

.singer {
  font-size: 18px;
  color: #646566;
}

/* 音频播放器 */
.audio-player {
  width: 100%;
  display: flex;
  justify-content: center;
}

.audio-control {
  width: 100%;
  max-width: 400px;
}

/* 歌词容器 */
.lyrics-container {
  width: 100%;
  max-width: 400px;
  height: 200px;
  overflow-y: auto;
  padding: 16px;
  background-color: #fbeaea;
  border-radius: 8px;
  text-align: center;
}

.lyrics-content {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.lyrics-line {
  font-size: 16px;
  color: #323233;
  line-height: 1.5;
  margin-bottom: 8px;
}

/* 歌曲操作 */
.music-actions {
  width: 100%;
  max-width: 200px;
}

/* 适配移动端 */
@media (max-width: 480px) {
  .content-area {
    padding: 16px;
  }
  
  .music-content {
    padding: 24px;
  }
  
  .song-name {
    font-size: 20px;
  }
  
  .singer {
    font-size: 16px;
  }
  
  .avatar {
    width: 60px;
    height: 60px;
  }
  
  .lyrics-container {
    height: 150px;
  }
  
  .lyrics-line {
    font-size: 14px;
  }
}
</style>