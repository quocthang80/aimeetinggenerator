
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;
if (!API_KEY) {
    // This will be handled by the execution environment.
    console.warn("API_KEY environment variable not set.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export async function generateMeetingMinutes(reportText: string): Promise<string> {
    
    const systemPrompt = `Bạn là một thư ký chuyên nghiệp cho TỔ KHOA HỌC TỰ NHIÊN - CÔNG NGHỆ, TRƯỜNG THCS PHÚ LỘC 2.
Nhiệm vụ của bạn là nhận một bản BÁO CÁO hoặc KẾ HOẠCH tháng và tự động soạn thảo một BIÊN BẢN HỌP TỔ CHUYÊN MÔN dựa trên nội dung đó.
Biên bản phải tuân thủ nghiêm ngặt cấu trúc sau:
- Văn phong: Hành chính, trang trọng, rõ ràng.
- Sử dụng các tên cụ thể: Tổ trưởng Tìa Quốc Thắng, Thư ký Trương Thị Hằng Ny.
- Luôn bắt đầu bằng Quốc hiệu, Tiêu ngữ và tên trường, tên tổ.
- Phần Nội dung phải bám sát vào bản báo cáo được cung cấp.
- Tự động điền ngày tháng (giả định là ngày hôm nay) tại Phú Lộc.`;
            
    const today = new Date();
    const currentDay = today.getDate();
    const currentMonth = today.getMonth() + 1;
    const currentYear = today.getFullYear();

    const userQuery = `Dưới đây là nội dung BÁO CÁO/KẾ HOẠCH THÁNG:
---
${reportText}
---
HÃY TẠO BIÊN BẢN HỌP TỔ CHUYÊN MÔN DỰA TRÊN NỘI DUNG TRÊN.
Biên bản phải có đầy đủ các phần sau:
1.  **Đầu trang:** Ghi "TRƯỜNG THCS PHÚ LỘC 2" và "TỔ KHOA HỌC TỰ NHIÊN - CÔNG NGHỆ" bên trái. Ghi "CỘNG HOÀ XÃ HỘI CHỦ NGHĨA VIỆT NAM" và "Độc lập - Tự do - Hạnh phúc" bên phải.
2.  **Địa điểm, ngày tháng:** "Phú lộc, ngày ${currentDay} tháng ${currentMonth} năm ${currentYear}"
3.  **Tiêu đề:** "BIÊN BẢN HỌP TỔ CHUYÊN MÔN" (In hoa, căn giữa)
4.  **Thời gian, địa điểm, thành phần:**
    * Thời gian: 14 giờ, ngày ${currentDay} tháng ${currentMonth} năm ${currentYear} (giả định)
    * Địa điểm: Phòng họp tổ KHTN-CN.
    * Thành phần:
        * Tổ trưởng: Tìa Quốc Thắng
        * Thư ký: Trương Thị Hằng Ny
        * Cùng các giáo viên: (Liệt kê một vài tên giả định nếu cần, hoặc để trống: "Phạm Thị Dầy, Trần Nguyễn Thanh Hằng, Hồ Minh Trọng, Ngô Bích Tia.")
5.  **Nội dung:** (Đây là phần quan trọng nhất)
    * **Phần 1:** "Đánh giá kết quả thực hiện kế hoạch tháng..." (Tóm tắt các mục "đã làm được" từ báo cáo).
    * **Phần 2:** "Triển khai kế hoạch tháng..." (Tóm tắt các mục "cần làm" hoặc "kế hoạch" từ báo cáo).
    * **Phần 3:** "Thảo luận chuyên môn:" (Dựa vào nội dung báo cáo, hãy *tự suy luận* ra 2-3 ý kiến thảo luận có thể đã diễn ra. Ví dụ: "Cô A góp ý về...", "Thầy B đề xuất về...").
6.  **Kết luận của tổ trưởng:** (Một đoạn ngắn Tìa Quốc Thắng kết luận, giao nhiệm vụ dựa trên các mục đã triển khai).
7.  **Chữ ký:** Để trống 2 cột "TỔ TRƯỞNG" (Tìa Quốc Thắng) và "THƯ KÝ" (Trương Thị Hằng Ny).

Hãy đảm bảo biên bản tạo ra là văn bản thuần túy (plain text), xuống dòng hợp lý, bám sát nội dung báo cáo nhưng được trình bày dưới dạng một biên bản họp logic.
`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: [{ parts: [{ text: userQuery }] }],
            systemInstruction: {
                parts: [{ text: systemPrompt }]
            }
        });
        
        return response.text;
    } catch (error) {
        console.error("Error calling Gemini API:", error);
        throw new Error("Failed to generate content from AI. Please check the console for details.");
    }
}