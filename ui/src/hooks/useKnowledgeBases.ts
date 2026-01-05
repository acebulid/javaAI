import { useEffect, useState } from "react";
import {
  createKnowledgeBase,
  type CreateKnowledgeBaseRequest,
  deleteKnowledgeBase,
  getKnowledgeBases,
} from "../api/api.ts";
import type { KnowledgeBase } from "../types";

export function useKnowledgeBases() {
  const [knowledgeBases, setKnowledgeBases] = useState<KnowledgeBase[]>([]);

  useEffect(() => {
    async function fetchData() {
      const resp = await getKnowledgeBases();
      // 将 KnowledgeBaseVO 转换为 KnowledgeBase 类型
      const converted = resp.knowledgeBases.map((kb) => ({
        knowledgeBaseId: kb.id,
        name: kb.name,
        description: kb.description || "",
      }));
      setKnowledgeBases(converted);
    }

    fetchData().then();
  }, []);

  async function createKnowledgeBaseHandle(
    request: CreateKnowledgeBaseRequest,
  ) {
    await createKnowledgeBase(request);
    const resp = await getKnowledgeBases();
    // 将 KnowledgeBaseVO 转换为 KnowledgeBase 类型
    const converted = resp.knowledgeBases.map((kb) => ({
      knowledgeBaseId: kb.id,
      name: kb.name,
      description: kb.description || "",
    }));
    setKnowledgeBases(converted);
  }

  async function deleteKnowledgeBaseHandle(knowledgeBaseId: string) {
    await deleteKnowledgeBase(knowledgeBaseId);
    // 删除后更新列表
    setKnowledgeBases(prev => prev.filter(kb => kb.knowledgeBaseId !== knowledgeBaseId));
  }

  return {
    knowledgeBases,
    createKnowledgeBaseHandle,
    deleteKnowledgeBaseHandle,
  };
}
