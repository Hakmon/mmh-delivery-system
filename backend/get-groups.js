import dotenv from 'dotenv';

dotenv.config();

const WHAPI_TOKEN = process.env.WHAPI_TOKEN;
const CHANNEL_ID = 'GRNLTRKKM5V';
const BASE_URL = `https://gate.whapi.cloud/channels/${CHANNEL_ID}`;

async function getGroups() {
  try {
    console.log('🔍 מחפש קבוצות...\n');
    
    // ננסה כמה endpoints
    const endpoints = [
      '/groups',
      '/chats',
      '/contacts'
    ];

    for (const endpoint of endpoints) {
      const url = `${BASE_URL}${endpoint}`;
      console.log(`נסיון: ${url}`);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${WHAPI_TOKEN}`,
          'Content-Type': 'application/json'
        }
      });

      console.log(`סטטוס: ${response.status}`);

      if (response.ok) {
        const data = await response.json();
        console.log('\n✅ נמצא!\n');
        console.log('=== תוצאה ===');
        console.log(JSON.stringify(data, null, 2));
        
        // מצא קבוצות
        let groups = [];
        
        if (data.groups) groups = data.groups;
        else if (data.chats) groups = data.chats;
        else if (Array.isArray(data)) groups = data;
        
        const filtered = groups.filter(g => g.id?.includes('@g.us'));
        
        if (filtered.length > 0) {
          console.log('\n=== קבוצות ===\n');
          filtered.forEach(group => {
            console.log(`📱 שם: ${group.name || group.subject || 'ללא שם'}`);
            console.log(`🆔 ID: ${group.id}`);
            console.log('-------------------\n');
          });
        }
        
        return;
      } else {
        const errorText = await response.text();
        console.log(`שגיאה: ${errorText}\n`);
      }
    }

    console.log('❌ אף endpoint לא עבד');

  } catch (error) {
    console.error('❌ שגיאה:', error.message);
  }
}

getGroups();