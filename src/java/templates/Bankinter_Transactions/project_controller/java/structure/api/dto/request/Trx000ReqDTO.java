package com.bankinter.services.cmd.payment.amcor.pt.api.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.io.Serial;
import java.io.Serializable;

public record Trx000ReqDTO(
        @JsonProperty("inCodCliente")
        @NotNull(message = "Client code can not be null")
        @Size(min = 7, max = 7, message = "Client code must be exactly 7 digits")
        Integer inCodCliente
) implements Serializable{
    @Serial
    private static final long serialVersionUID = 5758199172066367254L;
}

