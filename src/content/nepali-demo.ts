// Example Nepali sentences from the saved test split (data/test.csv).
// Labels come from the dataset. Predictions in the demo come from the trained models.
export const nepaliDemoExamples = [
  { text: "औषधिमा भ्रष्टाचार महा पापी", label: "Negative" },
  { text: "प्रकाश सर चोतिलो सारै मन तपाईं हरुलाइ", label: "Positive" },
  {
    text: "दिन आज दिन दाजु रबि संघ प्रत्यक्ष हेर्न पाहियो two_heartsजय नेपाल जय स्वाभिमान्two_heartstwo_heartsfolded_handsred_heart",
    label: "Positive",
  },
  {
    text: "विदेशी भूमिमा पसिना बगाई नेपालीहरुको समस्या एपिसोड प्रसारण दिनु हजुर बधाई",
    label: "Positive",
  },
  {
    text: "दुबैको सडक सुत्नु पर्ने नेपाली हरु मुलबासी मङ्गोल हरु सामाजिक क्रान्ति क्रान्तिको जरुरि नमुना यहि",
    label: "Neutral",
  },
  {
    text: "राछेस साले सम्पती हडप्नु नानिलाइ नागरिक्ता दिएर साले katha ghara कोच्नु",
    label: "Negative",
  },
  { text: "आज यहि दिन कुरेको आज दिन आज खुसी सुभ यात्रा रवि दाजु", label: "Positive" },
  { text: "कडा रबि दाइ सुरु भाषणgrinning_facegrinning_face", label: "Positive" },
  {
    text: "भन्यो बेइज्जत गरे ३ कक्षा पढ्दा एउटा science पढाउने गधाले कक्षामा सधैं नाङ्गै पारेर मानसिक टचर दिन्थ्यो बेलामा अहिले मिडिया राख्नै सकिन्थ्यो teacher लै अहिले हुन्थ्यो सकेनी मामाघर चाहिँ पुराउथे लाग्छ",
    label: "Negative",
  },
  { text: "निस्वार्थ भाव सच्चा देश भक्ति निडर ब्याक्ती हेम दाइ हुनुहुन्छ", label: "Positive" },
  {
    text: "सदा बहार करोड जनताले मन पराउने ब्याक्ति राजेश हमाल रबि लामिछाने कुलमान घिसिङ रमेश प्रसाईं अपिल त्रिपाठि लगाएत छन जय नेपाल जय नेपाली",
    label: "Positive",
  },
  { text: "मान्छेको दिमाग परिवर्तन हुदैन समाजमा मानवरुपि दानवको सोच निचनै", label: "Negative" },
] as const;

export const nepaliDemoLabels = ["Negative", "Neutral", "Positive"] as const;

export const nepaliDemoModels = [
  { key: "lstm", label: "LSTM", accuracy: 75.26 },
  { key: "bilstm", label: "Bi-LSTM", accuracy: 73.18 },
  { key: "gru", label: "GRU", accuracy: 72.14 },
  { key: "rnn", label: "RNN", accuracy: 72.4 },
] as const;
