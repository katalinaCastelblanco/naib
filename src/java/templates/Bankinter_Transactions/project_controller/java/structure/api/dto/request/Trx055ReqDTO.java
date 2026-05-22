package com.bankinter.services.cmd.payment.amcor.pt.api.dto.request;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Size;

import java.io.Serializable;

public record Trx055ReqDTO(
        @JsonProperty("inNumConta")
        @Size(min = 12, max = 12, message = "Account number must be exactly 7 digits")
        String inNumConta,
        @JsonProperty("inFillSer")
        String inFillSer) implements Serializable {
    private static final long serialVersionUID = -2482634222295741107L;
}