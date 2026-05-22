package com.bankinter.services.cmd.payment.amcor.pt.api.controller;

import com.bankinter.base.amc.amcor.pt.internal.cics.transaction.TrxProxyService;
import com.bankinter.services.cmd.payment.amcor.pt.api.dto.request.Trx055ReqDTO;
import com.bankinter.services.cmd.payment.amcor.pt.api.dto.response.Trx055ResDTO;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RestController;

@RestController
@Validated
public class Trx055Controller {

    private final TrxProxyService trxProxyService;

    public Trx055Controller(@Qualifier("Trx055") TrxProxyService trxProxyService) {
        this.trxProxyService = trxProxyService;
    }

    @GetMapping("/contas/consulta_iban")
    public ResponseEntity<Trx055ResDTO> executeTrx055(@ModelAttribute Trx055ReqDTO queryParams){
        trxProxyService.exec(null, queryParams);
        return ResponseEntity.ok().body(trxProxyService.exec(null, queryParams));
    }
}
