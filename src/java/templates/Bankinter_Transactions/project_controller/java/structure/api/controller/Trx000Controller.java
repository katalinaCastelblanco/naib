package com.bankinter.services.cmd.payment.amcor.pt.api.controller;

import com.bankinter.base.amc.amcor.pt.internal.cics.transaction.TrxProxyService;
import com.bankinter.services.cmd.payment.amcor.pt.api.dto.request.Trx000ReqDTO;
import com.bankinter.services.cmd.payment.amcor.pt.api.dto.response.Trx000ResDTO;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Validated
public class Trx000Controller {

    private final TrxProxyService trxProxyService;

    public Trx000Controller(@Qualifier("Trx000") TrxProxyService trxProxyService) {
        this.trxProxyService = trxProxyService;
    }

    @PostMapping("/login")
    public ResponseEntity<Trx000ResDTO> executeTrx000(@RequestBody final Trx000ReqDTO body){
        trxProxyService.exec(body, null);
        return ResponseEntity.ok().body(trxProxyService.exec(body, null));
    }
}
