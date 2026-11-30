import { redirect } from "next/navigation";

// 舊網址：發表 Fun Fact 已經移到「開始撰寫」頁（/write），這裡自動轉過去，舊連結不會壞
export default function NewFactRedirect() {
  redirect("/write?type=fact");
}
