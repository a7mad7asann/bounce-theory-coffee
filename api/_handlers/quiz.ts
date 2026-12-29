import { applyCors, getServiceSupabase, type ApiRequest, type ApiResponse } from "../_lib/supabase";

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (applyCors(req, res)) return;
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const supabase = getServiceSupabase();
  if (!supabase) return res.status(200).json({ quiz: null });

  try {
    const { data: versionRow } = await supabase
      .from("site_versions")
      .select("document")
      .eq("status", "published")
      .order("version_number", { ascending: false })
      .limit(1)
      .maybeSingle();

    const doc = versionRow?.document as any;
    let quiz = doc?.quiz ?? null;

    // Fallback to normalized quiz tables when the published document does not embed quiz config yet
    if (!quiz || !Array.isArray(quiz.questions) || quiz.questions.length === 0) {
      const [{ data: qRows }, { data: aRows }] = await Promise.all([
        supabase.from("quiz_questions").select("*").eq("enabled", true).order("position", { ascending: true }),
        supabase.from("quiz_answers").select("*").eq("enabled", true).order("position", { ascending: true }),
      ]);

      if (qRows && qRows.length > 0) {
        const answersByQ = new Map<string, any[]>();
        for (const a of aRows ?? []) {
          const list = answersByQ.get(a.question_id) ?? [];
          list.push({
            id: a.id,
            label: { ar: a.label_ar, en: a.label_en || a.label_ar },
            value: a.answer_value,
            valueLabel: { ar: a.value_label_ar, en: a.value_label_en || a.value_label_ar },
            imageUrl: a.image_url || "",
            enabled: Boolean(a.enabled),
          });
          answersByQ.set(a.question_id, list);
        }

        quiz = {
          enabled: true,
          title: { ar: "اكتشف قهوتك", en: "Find your coffee" },
          description: { ar: "جاوب على ٣ أسئلة ونرشّح لك بنّ يناسب ذوقك.", en: "Answer 3 questions to find your blend." },
          resultHeading: { ar: "قهوتك المناسبة", en: "Your coffee match" },
          ctaLabel: { ar: "أضف للسلة", en: "Add to cart" },
          retryLabel: { ar: "جرّب مرة تانية", en: "Start over" },
          outOfStockNote: {
            ar: "الاختيار ده غير متوفر حاليًا — رشّحنا لك بديل متوفر قريب من ذوقك:",
            en: "This exact pack is currently out of stock — here is the closest available alternative:",
          },
          alternativeHeading: { ar: "بديل متاح الآن", en: "Available alternative" },
          questions: qRows.map((q: any) => ({
            id: q.id,
            key: q.question_key,
            title: { ar: q.title_ar, en: q.title_en || q.title_ar },
            enabled: Boolean(q.enabled),
            options: answersByQ.get(q.id) ?? [],
          })),
        };
      }
    }

    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=120");
    return res.status(200).json({ quiz });
  } catch (err) {
    console.error("quiz API error:", err);
    return res.status(500).json({ error: "Failed to load quiz configuration" });
  }
}
