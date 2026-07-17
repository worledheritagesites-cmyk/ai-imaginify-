export default async function handler(req, res) {
    // ከ POST ውጪ የሚመጡ ጥሪዎችን ውድቅ ማድረግ
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }

    const { prompt } = req.body;
    
    // በ Vercel ውስጥ የምንደብቀውን የ API ቁልፍ እዚህ ጋር ይጠራዋል
    const apiKey = process.env.GEMINI_API_KEY; 

    if (!apiKey) {
        return res.status(500).json({ error: 'የ API ቁልፍ አልተገኘም! እባክዎ Vercel Settings ላይ ያዋቅሩት።' });
    }

    try {
        // ከፍተኛ ጥራት ያለው የኢሜጅ ሞዴል ጥሪ (Imagen 3)
        const googleResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/imagen-3.0-generate-002:generateImages?key=${apiKey}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                prompt: { text: prompt },
                numberOfImages: 1,
                aspectRatio: "1:1", // የካንቫስ መጠን (እንደ ምርጫህ መቀየር ትችላለህ)
                outputMimeType: "image/jpeg",
                compressionQuality: 100 // ጥራቱ ከፍተኛ እንዲሆን 100% እናደርገዋለን
            })
        });

        const data = await googleResponse.json();

        // ምላሹን መፈተሽ
        if (data.generatedImages && data.generatedImages[0]) {
            const base64Image = data.generatedImages[0].image.imageBytes;
            // ምስሉን በቀጥታ ለዌብሳይቱ ማስተላለፍ
            return res.status(200).json({ imageUrl: `data:image/jpeg;base64,${base64Image}` });
        } else {
            return res.status(400).json({ error: data.error?.message || 'ምስሉን ማመንጨት አልተቻለም።' });
        }

    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
}