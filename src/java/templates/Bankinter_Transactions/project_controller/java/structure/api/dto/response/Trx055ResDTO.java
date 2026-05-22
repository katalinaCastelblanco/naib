package com.bankinter.services.cmd.payment.amcor.pt.api.dto.response;

import com.fasterxml.jackson.annotation.JsonProperty;

import java.io.Serializable;

public record Trx055ResDTO(
        @JsonProperty("iban")
        String iban,
        @JsonProperty("contaInd")
        String contaInd,
        @JsonProperty("contaDesc")
        String contaDesc) implements Serializable {
    private static final long serialVersionUID = -107095067260452093L;
}