export interface Question {
  s: string;        // Question text
  o: string[];      // Options
  c: number;        // Correct option index
}

export interface GameState {
  currentQuestionIndex: number;
  isGameStarted: boolean;
  isGameFinished: boolean;
  wrongAttemptsCount: number;
  feedbackText: string;
}

export const INITIAL_QUESTIONS: Question[] = [
  { s: "1. Yiğit Hangi Takımlıdır?", o: ["Galatasaray", "Fenerbahçe", "Beşiktaş", "Trabzon"], c: 0 },
  { s: "2. Yiğitin en sevdiği futbolcu kimdir?", o: ["Messi", "Ronaldo", "Neymar", "Hazard"], c: 1 },
  { s: "3. Yiğit Kolayı nasıl içer? :)", o: ["Zero", "Normal"], c: 0 },
  { s: "4. Yiğit kaç gibi uyur?", o: ["11-12", "12-1", "9-10", "2-3"], c: 3 },
  { s: "5. Yiğit'in en keyif aldığı şey nedir?", o: ["Maç Yönetmek", "Spor Yapmak", "Ceylinle konuşmak", "Yemek Yemek"], c: 2 },
  { s: "6. Yiğit evinde hangi hayvanı besler?", o: ["Köpek", "Muhabbet Kuşu", "Kaplumbağa", "Kedi"], c: 1 },
  { s: "7. Ortak Blendimiz % kaç uyumlu?", o: ["10", "50", "98", "90", "95"], c: 2 },
  { s: "8. Yiğit'in kaç kardeşi vardır?", o: ["0", "3", "2", "1"], c: 3 },
  { s: "9. Yiğit'in hoşlandığı kızın adı nedir?", o: ["CEYLİN"], c: 0 },
  { s: "10. Ceylin benimle çıkar mısın? 💕", o: ["EVET"], c: 0 }
];
