import { afterEach, describe, expect, it, vi } from "vitest";
import {
  active,
  calculateDeadline,
  deadlineAlert,
  flowStatus,
} from "../lib/domain";
import { schemas } from "../lib/validation";
describe("Prazos — RD01/RD02 e alertas RS16/RS26", () => {
  it("conta dias corridos excluindo o dia inicial", () =>
    expect(calculateDeadline("2026-12-04", 3, "CORRIDOS")).toBe("2026-12-07"));
  it("exclui finais de semana e apenas feriados configurados", () => {
    expect(calculateDeadline("2026-12-04", 2, "UTEIS")).toBe("2026-12-08");
    expect(calculateDeadline("2026-12-04", 2, "UTEIS", ["2026-12-07"])).toBe(
      "2026-12-09",
    );
    expect(calculateDeadline("2026-12-04", 10, "UTEIS")).toBe("2026-12-18");
  });
  it("atrasa apenas registros ativos e preserva a etapa", () => {
    expect(deadlineAlert("2026-12-06", true, 3, "2026-12-07")).toBe("Atrasada");
    expect(deadlineAlert("2026-12-07", true, 3, "2026-12-07")).toBe(
      "Próxima do vencimento",
    );
    expect(deadlineAlert("2026-12-10", true, 3, "2026-12-07")).toBe(
      "Próxima do vencimento",
    );
    expect(deadlineAlert("2026-12-11", true, 3, "2026-12-07")).toBe("No prazo");
    expect(
      deadlineAlert("2026-12-11", true, Number.MAX_SAFE_INTEGER, "2026-12-07"),
    ).toBe("Próxima do vencimento");
    expect(deadlineAlert("2026-12-01", false, 3, "2026-12-07")).toBe("");
    expect(active("PROCURADORIA_AGUARDANDO_RESPOSTA")).toBe(true);
  });
});
describe("Validação de entrada", () => {
  const data = {
    subject: "Demanda fictícia",
    description: "Descrição sintética",
    origin: "OUTRO",
    originDetails: "",
    receivedOn: "2026-12-07",
  };
  it("exige detalhes para origem Outro e rejeita datas inexistentes", () => {
    expect(schemas.demand.safeParse(data).success).toBe(false);
    expect(
      schemas.demand.safeParse({
        ...data,
        originDetails: "Canal de demonstração",
        receivedOn: "2026-02-30",
      }).success,
    ).toBe(false);
    expect(schemas.demand.safeParse({ ...data, origin: "EMAIL" }).success).toBe(
      true,
    );
  });
  it("rejeita prazo fracionário", () => {
    expect(
      schemas.deadline.safeParse({
        demandId: 1,
        days: 2.5,
        unit: "UTEIS",
        baseOn: "2026-12-07",
        reason: "Exemplo",
      }).success,
    ).toBe(false);
  });
  it("exige uma situação válida somente na etapa de assinatura", () => {
    const flow = {
      demandId: 1,
      occurredOn: "2026-12-07",
      destination: "Participante fictício",
      notes: "Demonstração",
    };
    expect(
      schemas.flow.parse({ ...flow, stage: "REITORIA" }).signature,
    ).toBeNull();
    expect(
      schemas.flow.safeParse({ ...flow, stage: "ASSINATURA" }).success,
    ).toBe(false);
    expect(
      schemas.flow.safeParse({
        ...flow,
        stage: "ASSINATURA",
        signature: "INVALIDA",
      }).success,
    ).toBe(false);
    expect(flowStatus("ASSINATURA", "CANCELADA")).toBe("ASSESSORIA");
  });
});

describe("Configuração local", () => {
  afterEach(() => vi.unstubAllEnvs());

  it.each(["inválido", "Infinity", "-1", ""])(
    "usa valores padrão para configuração inválida (%s)",
    async (value) => {
      vi.resetModules();
      vi.stubEnv("ALERT_DAYS", value);
      vi.stubEnv("MAX_UPLOAD_MB", value);
      const { config } = await import("../lib/config");
      expect(config.alertDays).toBe(3);
      expect(config.maxUploadBytes).toBe(10 * 1024 * 1024);
    },
  );

  it("preserva janela de zero dias e tamanho fracionário positivo", async () => {
    vi.resetModules();
    vi.stubEnv("ALERT_DAYS", "0");
    vi.stubEnv("MAX_UPLOAD_MB", "0.5");
    const { config } = await import("../lib/config");
    expect(config.alertDays).toBe(0);
    expect(config.maxUploadBytes).toBe(512 * 1024);
  });
});
