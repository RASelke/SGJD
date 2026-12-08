import { describe, expect, it } from "vitest";
import { active, calculateDeadline, deadlineAlert } from "../lib/domain";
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
});
