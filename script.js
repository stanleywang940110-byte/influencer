// Game State
let state = {
    followers: 1200,
    money: 100, // New resource
    mental: 100,
    idea: 50,
    energy: 3,
    day: 1,
    maxDays: 30,
    followerTrend: 0,
    multiplier: 1.0, // For shop upgrades
    
    // Trend system
    currentTrendType: null, // 'trend' or 'passion'
    trendDaysLeft: 0,
    trendName: '無'
};

const TRENDS = [
    { type: 'trend', name: '大眾口味：無腦搞笑迷因', desc: '現在大家只愛看短平快的笑話。跟風吧！' },
    { type: 'passion', name: '小眾崛起：高質感生活VLOG', desc: '演算法突然開始推送有質感的個人原創長影音了！' },
    { type: 'none', name: '演算法穩定，無特殊風向', desc: '目前流量非常平均。' }
];

const EVENTS = [
    {
        title: '💼 天降業配', desc: '有個不知名手遊廠商想花 $3000 請你業配，但腳本超級無聊又尷尬，拍了大概會掉粉。',
        yes: () => {
            state.money += 3000; state.followers -= 300; state.mental -= 20;
            showToast('為了賺錢出賣靈魂... 獲得 $3000，但失去了一些粉絲和尊嚴。', 'event');
        },
        no: () => {
            state.mental += 10;
            showToast('拒絕了無良業配！雖然沒賺到錢，但對得起自己。(防線 +10)', 'good');
        }
    },
    {
        title: '🔥 酸民炎上危機', desc: '有人在論壇惡意截圖公審你的長相，引來了一卡車酸民留惡言，但也帶動了大量曝光和流量。你要正面開戰回嗆嗎？',
        yes: () => {
            state.followers += 2500; state.mental -= 40;
            showToast('正面迎戰酸民！流量暴增，但你的內心千瘡百孔。(粉絲 +2500, 防線 -40)', 'bad');
        },
        no: () => {
            state.followers -= 100; state.mental += 5;
            showToast('眼不見為淨。酸民覺得無趣就散了，掉了一點粉但保住了內心平靜。', 'info');
        }
    },
    {
        title: '🤝 同行蹭流量', desc: '有個比你不紅、滿口謊言的網紅私訊想跟你合作拍片，他只是想蹭你的流量。',
        yes: () => {
            state.followers += 100; state.mental -= 15;
            showToast('勉強答應合作，拍攝過程充滿尷尬與假笑。(防線 -15)', 'bad');
        },
        no: () => {
            state.mental += 5;
            showToast('果斷拒絕！省下了無效社交的麻煩。', 'good');
        }
    }
];

const COSTS = {
    surf: { energy: 1, idea: -20 },
    trend: { energy: 1, idea: 15 },
    passion: { energy: 1, idea: 25 },
    rest: { energy: 1, idea: 0 }
};

// DOM Elements
const els = {
    followers: document.getElementById('val-followers'),
    money: document.getElementById('val-money'),
    mentalBar: document.getElementById('bar-mental'),
    ideaBar: document.getElementById('bar-idea'),
    energyDots: document.getElementById('energy-dots'),
    energyText: document.getElementById('energy-text'),
    dayCounter: document.getElementById('day-counter'),
    notificationArea: document.getElementById('notification-area'),
    device: document.querySelector('.device'),
    
    trendText: document.getElementById('trend-text'),
    
    btnSurf: document.getElementById('btn-surf'),
    btnTrend: document.getElementById('btn-post-trend'),
    btnPassion: document.getElementById('btn-post-passion'),
    btnRest: document.getElementById('btn-rest'),
    btnEndDay: document.getElementById('btn-end-day'),
    btnShop: document.getElementById('btn-open-shop'),
    
    modalEnd: document.getElementById('game-over-modal'),
    modalEvent: document.getElementById('event-modal'),
    modalShop: document.getElementById('shop-modal'),
    
    // Event DOM
    eventTitle: document.getElementById('event-title'),
    eventDesc: document.getElementById('event-desc'),
    btnEventYes: document.getElementById('btn-event-yes'),
    btnEventNo: document.getElementById('btn-event-no'),
    
    // Shop DOM
    shopMoney: document.getElementById('shop-money-display'),
    btnCloseShop: document.getElementById('btn-close-shop'),
    btnBuyCoffee: document.getElementById('buy-coffee'),
    btnBuyTherapy: document.getElementById('buy-therapy'),
    btnBuyCamera: document.getElementById('buy-camera')
};

function formatNum(num) {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 10000) return (num / 10000).toFixed(1) + 'W';
    return num.toLocaleString();
}

function updateTrend() {
    if (state.trendDaysLeft <= 0) {
        const tr = TRENDS[Math.floor(Math.random() * TRENDS.length)];
        state.currentTrendType = tr.type;
        state.trendName = tr.name;
        state.trendDaysLeft = Math.floor(Math.random() * 3) + 2; // 2-4 days
        showToast(`📊 演算法改版！${tr.desc}`, 'info');
    }
    els.trendText.innerText = `近期演算法偏好：${state.trendName} (剩餘 ${state.trendDaysLeft} 天)`;
}

function calcIncome(followerGain) {
    if (followerGain > 0 && state.followers > 5000) {
        // You gain some passive income matching your influence
        const earn = Math.floor(followerGain * 0.2 * state.multiplier) + Math.floor(state.followers * 0.01);
        state.money += earn;
        if (earn > 100) {
            showToast(`📈 流量變現，這支影片為你帶來 $${earn} 的業配與廣告分潤。`, 'good');
        }
    }
}

function updateUI() {
    state.mental = Math.max(0, Math.min(100, state.mental));
    state.idea = Math.max(0, Math.min(100, state.idea));
    state.followers = Math.max(0, state.followers);

    const targetFollowers = formatNum(state.followers);
    if(els.followers.innerText !== targetFollowers) {
        els.followers.innerText = targetFollowers;
        els.followers.classList.add('glitch');
        setTimeout(() => els.followers.classList.remove('glitch'), 300);
    }
    
    els.money.innerText = '$' + formatNum(state.money);
    els.shopMoney.innerText = '$' + formatNum(state.money);
    
    els.mentalBar.style.width = state.mental + '%';
    els.ideaBar.style.width = state.idea + '%';
    els.dayCounter.innerText = state.day;
    els.energyText.innerText = state.energy;

    els.energyDots.innerHTML = '';
    for(let i=0; i<3; i++) {
        els.energyDots.innerHTML += `<span class="dot ${i < state.energy ? 'active' : ''}"></span>`;
    }

    els.btnSurf.disabled = state.energy < 1;
    els.btnTrend.disabled = state.energy < 1 || state.idea < COSTS.trend.idea;
    els.btnPassion.disabled = state.energy < 1 || state.idea < COSTS.passion.idea;
    els.btnRest.disabled = state.energy < 1;
    els.btnEndDay.disabled = state.energy > 0;
    
    // Shop buttons
    els.btnBuyCoffee.disabled = state.money < 50;
    els.btnBuyTherapy.disabled = state.money < 500;
    els.btnBuyCamera.disabled = state.money < 1000;

    if (state.mental < 30) {
        els.device.classList.add('anxious-screen');
    } else {
        els.device.classList.remove('anxious-screen');
    }

    checkGameEnd();
}

function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerText = message;
    els.notificationArea.prepend(toast);
    
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-20px) scale(0.9)';
        setTimeout(() => toast.remove(), 400);
    }, 3500);
}

function scrollActionPanelTop() {
    // 頁面已修改為無滾動模式，不需執行捲動
}

function actionSurf() {
    if(state.energy < 1) return;
    state.energy -= 1;
    const ideaGained = Math.floor(Math.random() * 15) + 15;
    state.idea += ideaGained;
    if (Math.random() > 0.3) {
        const mentalLost = Math.floor(Math.random() * 12) + 8;
        state.mental -= mentalLost;
        showToast(`看了同儕的 Reels 流量都超好，覺得自己好爛... (防線 -${mentalLost}, 靈感 +${ideaGained})`, 'bad');
    } else {
        showToast(`滑到了一個不錯的熱門音檔！ (靈感 +${ideaGained})`, 'good');
    }
    scrollActionPanelTop();
    updateUI();
}

function actionTrend() {
    if(state.energy < 1 || state.idea < COSTS.trend.idea) return;
    state.energy -= 1;
    state.idea -= COSTS.trend.idea;
    const mentalLost = 15;
    state.mental -= mentalLost;
    
    let baseGain = Math.floor(state.followers * 0.05);
    const rng = Math.random();
    let followersGained = 0;
    
    let multiplier = state.multiplier;
    if (state.currentTrendType === 'trend') multiplier *= 1.8; // Huge bonus if matching trend
    else if (state.currentTrendType === 'passion') multiplier *= 0.5; // Penalty
    
    if (rng > 0.6) {
        followersGained = Math.floor((baseGain * 6 + 1500) * multiplier);
        showToast(`跟風迷因大爆紅！果然無腦的內容大家最愛！ (粉絲 +${followersGained}, 防線 -${mentalLost})`, 'good');
    } else {
        followersGained = Math.floor((baseGain + 300) * multiplier);
        showToast(`流量不錯，但拍這東西讓你覺得自己像個空殼。(粉絲 +${followersGained}, 防線 -${mentalLost})`, 'info');
    }
    
    state.followers += followersGained;
    state.followerTrend = 1;
    calcIncome(followersGained);
    scrollActionPanelTop();
    updateUI();
}

function actionPassion() {
    if(state.energy < 1 || state.idea < COSTS.passion.idea) return;
    state.energy -= 1;
    state.idea -= COSTS.passion.idea;
    const mentalGained = 18;
    state.mental += mentalGained;
    
    const rng = Math.random();
    let followersChange = 0;
    
    let multiplier = state.multiplier;
    let boostChance = 0.85; // Need to roll better than 0.85 to go viral normally
    if (state.currentTrendType === 'passion') {
        multiplier *= 2.0; 
        boostChance = 0.5; // Much easier to go viral if algorithm favors passion
    } else if (state.currentTrendType === 'trend') {
        multiplier *= 0.4;
        boostChance = 0.95; // Almost impossible
    }
    
    if (rng > boostChance) {
        followersChange = Math.floor((Math.floor(state.followers * 0.1) + 4000) * multiplier);
        showToast(`奇蹟！用心製作的原創企劃被演算法眷顧了！ (粉絲 +${followersChange}, 防線 +${mentalGained})`, 'good');
        state.followerTrend = 2;
    } else if (rng > 0.4) {
        followersChange = Math.floor(150 * multiplier);
        showToast(`反應平平...雖然沒人在看，但完成熱愛的作品很有成就感！ (粉絲 +${followersChange}, 防線 +${mentalGained})`, 'info');
        state.followerTrend = -1;
    } else {
        followersChange = -80;
        showToast(`演算法無情拋棄，甚至掉粉了。但沒關係，你拍得很開心。(粉絲 ${followersChange}, 防線 +${mentalGained})`, 'bad');
        state.followerTrend = -2;
    }
    
    state.followers += followersChange;
    calcIncome(followersChange);
    scrollActionPanelTop();
    updateUI();
}

function actionRest() {
    if(state.energy < 1) return;
    state.energy -= 1;
    const mentalGain = 30;
    state.mental += mentalGain;
    const drop = Math.floor(state.followers * 0.02) + 20;
    state.followers -= drop;
    state.followerTrend = -1;
    showToast(`發布停更聲明去放空一天。身心舒暢，但掉了一點粉。(防線 +${mentalGain}, 粉絲 -${drop})`, 'info');
    scrollActionPanelTop();
    updateUI();
}

// Random Events
let currentEventObj = null;

function triggerRandomEvent() {
    const ev = EVENTS[Math.floor(Math.random() * EVENTS.length)];
    currentEventObj = ev;
    els.eventTitle.innerText = ev.title;
    els.eventDesc.innerText = ev.desc;
    els.modalEvent.classList.add('active');
}

els.btnEventYes.addEventListener('click', () => {
    els.modalEvent.classList.remove('active');
    if (currentEventObj) currentEventObj.yes();
    currentEventObj = null;
    finishEndDay();
});

els.btnEventNo.addEventListener('click', () => {
    els.modalEvent.classList.remove('active');
    if (currentEventObj) currentEventObj.no();
    currentEventObj = null;
    finishEndDay();
});

function endDay() {
    // 25% chance of event, starting from day 3
    if (state.day >= 3 && Math.random() < 0.25) {
        triggerRandomEvent();
    } else {
        finishEndDay();
    }
}

function finishEndDay() {
    state.day += 1;
    state.energy = 3;
    state.trendDaysLeft -= 1;
    updateTrend();
    
    // Compulsive checking
    if (Math.random() > 0.4) {
        setTimeout(() => {
            if (state.followerTrend > 0) {
                state.mental += 8;
                showToast(`【大腦強迫症】打開後台發現漲粉了！獲得多巴胺慰藉。 (防線 +8)`, 'good');
            } else {
                state.mental -= 15;
                showToast(`【大腦強迫症】睡前看數據發現卡流量，覺得世界末日，焦慮感襲來。 (防線 -15)`, 'bad');
            }
            updateUI();
        }, 600);
    }
    
    if (state.day > state.maxDays) {
        checkGameEnd();
    } else {
        updateUI();
    }
}

function checkGameEnd() {
    if (state.mental <= 0) {
        triggerEnding('burnout');
        return;
    }
    if (state.day > state.maxDays) {
        if (state.followers >= 100000) triggerEnding('success');
        else if (state.followers < 10000) triggerEnding('hidden_happy');
        else triggerEnding('normal');
    }
}

function triggerEnding(type) {
    els.modalEnd.classList.add('active');
    document.getElementById('end-followers').innerText = formatNum(state.followers);
    document.getElementById('end-days').innerText = Math.min(state.day, state.maxDays);
    
    const title = document.getElementById('ending-title');
    const img = document.getElementById('ending-img');
    const desc = document.getElementById('ending-desc');

    switch(type) {
        case 'burnout':
            title.innerText = "😵 結局：身心崩潰";
            img.src = "https://images.unsplash.com/photo-1494200483035-db7af642c331?auto=format&fit=crop&q=80&w=400";
            desc.innerText = "你被無情的流量和比較心態壓垮，決定刪除帳號無限期停更。或許，找回沒有濾鏡的真實生活，才是你最需要的。";
            break;
        case 'success':
            title.innerText = "💎 結局：百萬頂流";
            img.src = "https://images.unsplash.com/photo-1533227260832-8efa12084f39?auto=format&fit=crop&q=80&w=400";
            desc.innerText = "十萬粉達成，獲得了巨額財富！雖然每天醒來依然要在意冰冷的數據，但這就是成為頂流的代價。你做得很好。";
            break;
        case 'hidden_happy':
            title.innerText = "☕ 隱藏結局：小眾而自由";
            img.src = "https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&q=80&w=400";
            desc.innerText = "流量非常普通，但你很快樂。留下來的都是懂你幽默感的好友與小鐵粉。你找回了創作最純粹的快樂。";
            break;
        case 'normal':
            title.innerText = "🎈 結局：不上不下的創作者";
            img.src = "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=400";
            desc.innerText = "三十天結束了。你的網紅之路還在前進，但流量焦慮也將繼續伴隨著你每一天。加油。";
            break;
    }
}

// Shop Functions
els.btnShop.addEventListener('click', () => { els.modalShop.classList.add('active'); updateUI(); });
els.btnCloseShop.addEventListener('click', () => els.modalShop.classList.remove('active'));

els.btnBuyCoffee.addEventListener('click', () => {
    if (state.money >= 50) {
        state.money -= 50; state.energy += 1; state.mental += 10;
        showToast('買了杯昂貴的星冰樂，喝甜的讓人心情變好！(⚡ +1, 防線 +10)', 'info');
        updateUI();
    }
});
els.btnBuyTherapy.addEventListener('click', () => {
    if (state.money >= 500) {
        state.money -= 500; state.mental = 100;
        showToast('找了專業心理諮商師聊聊，清空了所有的負面情緒。(防線回滿) 💖', 'good');
        updateUI();
    }
});
els.btnBuyCamera.addEventListener('click', () => {
    if (state.money >= 1000) {
        state.money -= 1000; state.multiplier += 0.5;
        showToast('爽買最新款無反相機！畫質提昇，之後的影片流量加成增加 50% 📷!', 'good');
        els.btnBuyCamera.disabled = true; // one time buy visual cue wait actually they can buy again but disabled temporarily UI handles it
        // wait let's just make it buyable multiple times
        updateUI();
    }
});

function restartGame() {
    state = { followers: 1200, money: 100, mental: 100, idea: 50, energy: 3, day: 1, maxDays: 30, followerTrend: 0, multiplier: 1.0, currentTrendType: null, trendDaysLeft: 0, trendName: '無' };
    els.modalEnd.classList.remove('active'); els.notificationArea.innerHTML = '';
    updateTrend(); updateUI();
}

els.btnSurf.addEventListener('click', actionSurf);
els.btnTrend.addEventListener('click', actionTrend);
els.btnPassion.addEventListener('click', actionPassion);
els.btnRest.addEventListener('click', actionRest);
els.btnEndDay.addEventListener('click', endDay);
document.getElementById('btn-restart').addEventListener('click', restartGame);

// Initial start
updateTrend();
updateUI();
