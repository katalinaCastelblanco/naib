package com.bankinter.services.cmd.payment.amcor.pt.api.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.io.Serial;
import java.io.Serializable;

public record Trx000ResDTO(
        @JsonProperty("nome")
        String nome,
        @JsonProperty("codGestor")
        String codGestor,
        @JsonProperty("sexo")
        String sexo,
        @JsonProperty("tipo")
        String tipo,
        @JsonProperty("classe")
        String classe,
        @JsonProperty("nivel")
        String nivel,
        @JsonProperty("segmento")
        String segmento,
        @JsonProperty("subSegmento")
        String subSegmento,
        @JsonProperty("telemovel")
        String telemovel,
        @JsonProperty("codPais")
        String codPais,
        @JsonProperty("estado")
        String estado,
        @JsonProperty("estadosync")
        String estadosync,
        @JsonProperty("gestorbk")
        String gestorbk,
        @JsonProperty("codLEI")
        String codLEI,
        @JsonProperty("iforweb")
        String iforweb
) implements Serializable {
    @Serial
    private static final long serialVersionUID = -8015919180385466455L;
}
