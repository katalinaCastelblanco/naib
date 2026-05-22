import fs from 'fs/promises';
import { generateText } from "./watsonxAdaptor.mjs"

export async function mainWatson (javaFilePath, javaFileName, documentation) {
    const fullPath = javaFilePath + javaFileName;
    const javaCode = await fs.readFile(fullPath, 'utf8');

    const lines = javaCode.split('\n');
    let packageStatment = [];
    let includes = [];
    let classDefinition = [];
    let methodDefinition = [];

    let includeFlag = true;
    let classFlag = false;
    let methodFlag = false;

    lines.forEach(line => {
        if (line.includes('package')) {
            packageStatment.push(line);}
        if (line.includes('import')) {
            includes.push(line);
        } else if (line.includes('public class')) {
            classFlag = true;
            classDefinition.push(line);
            includeFlag = false;
        } else if (classFlag) {
            classDefinition.push(line);
            if (line.includes('public BqPaymentSimulation execute')) {
                methodFlag = true;
            }
        }

        if (methodFlag) {
            methodDefinition.push(line);
        }
    });

    const javaClassContent = packageStatment.join('\n') + '\n' + classDefinition.join('\n') + '\n' + methodDefinition.join('\n');
    const javaDocumentation = documentation
    const response = await generateText(
        `Instruction: You are an expert Java Springboot Developer and your main task is to refactor Java Code to fix errors and adjust it following functional modeling. The user will provide you the Java Class that wants to be modified, documentation and Java Classes that are included in the logic.
** IMPORTANT NOTES **
* The output should be the Target Java class refactored to optimized the code.
* The output should follow the requirements in the "Documentation for the Target Java Class" section.
* The output should be only the Java Code needed. Don't add anything else.
* The Java code must be generated inside "\`\`\`java ... \`\`\`".
* All the comments must be in english.
* Make sure the Java code doesn't have any errors of any kind, specially syntax errors.
* The code MUST BE LOGICAL CORRECT, for example, you can't assign the output of a method to an input variable.
* Do not create new classes or interfaces to refactor the code.
* Do not assume anything, create code with classes shared in the context. If you are working with ENUM classes you must attach to the possible values of the ENUM class.
* DO NOT create any new values for ENUM classes, use only the values that are explicit in the ENUM class.
* Make sure to open and close classes, methods, and loops correctly.

** ADDITIONAL DETAILS **
* You create a new Business Exception this way: new BusinessException("code","message") for example new BusinessException("404","Not found").
* The code you are refining would probably still need to be finished by a human developer, so be sure to leave comments where necessary.
* DO NOT create any new values for ENUM classes, use only the values that are explicit in the ENUM class.

## Target Java Class:

${javaCode} 

## Related Java Classes 

** TypeCodeENUM.java **

package com.bankinter.services.domain.entities;

import java.util.*;
public enum TypeCodeENUM {
    CARD_PAYMENT, 
    STATE_PAYMENT, 
    SERVICE_PAYMENT, 
    SOCIAL_SECURITY_PAYMENT, 
    SOCIAL_SECURITY_PAYMENT_TAXES, 
    INTERNAL_TRANSFER, 
    NATIONAL_TRANSFER, 
    INTERNATIONAL_TRANSFER, 
    GROUP_TRANSFER, 
    SEPA_TRANSFER 
}

** AssetType.Java **

package com.bankinter.pt.services.pmd.paymentinitiation.amcor.domain.model;

import java.util.Objects;
import java.util.Optional;
import java.util.List;
import java.util.ArrayList;
import java.util.Date;
import java.util.Collections;
import java.util.stream.Collectors;
import com.bankinter.pt.services.pmd.paymentinitiation.amcor.domain.model.CreditInstrumentTransferEnt;
import com.bankinter.pt.services.pmd.paymentinitiation.amcor.domain.model.CreditInstrumentPaymentEnt;
import com.bankinter.pt.services.pmd.paymentinitiation.amcor.domain.model.DebitInstrumentEnt;
import com.bankinter.pt.services.pmd.paymentinitiation.amcor.api.dto.TypeCodeENUM;
import com.bankinter.pt.services.pmd.paymentinitiation.amcor.domain.model.CurrencyAmountEnt;
import com.bankinter.pt.services.pmd.paymentinitiation.amcor.domain.model.SocialSecurityDataEnt;
import com.bankinter.pt.services.pmd.paymentinitiation.amcor.domain.model.PaymentProcessingEnt;
import com.bankinter.pt.services.pmd.paymentinitiation.amcor.domain.model.CurrencyExchangeEnt;
import com.bankinter.pt.services.pmd.paymentinitiation.amcor.domain.model.ScheduleEnt;
import com.bankinter.pt.services.pmd.paymentinitiation.amcor.domain.model.NotificationEnt;

public class AssetTypeEnt {
    private CreditInstrumentTransferEnt creditInstrumentTransfer;
    private CreditInstrumentPaymentEnt creditInstrumentPayment;
    private DebitInstrumentEnt debitInstrument;
    private TypeCodeENUM typeCode;
    private CurrencyAmountEnt instructedAmount;
    private String paymentPurpose;
    private SocialSecurityDataEnt socialSecurityData;
    private PaymentProcessingEnt processingInstruction;
    private CurrencyExchangeEnt currencyExchange;
    private ScheduleEnt schedule;
    private NotificationEnt notification;

    public AssetTypeEnt(){}

    public AssetTypeEnt(CreditInstrumentTransferEnt creditInstrumentTransfer, CreditInstrumentPaymentEnt creditInstrumentPayment, DebitInstrumentEnt debitInstrument, TypeCodeENUM typeCode, CurrencyAmountEnt instructedAmount, String paymentPurpose, SocialSecurityDataEnt socialSecurityData, PaymentProcessingEnt processingInstruction, CurrencyExchangeEnt currencyExchange, ScheduleEnt schedule, NotificationEnt notification){
        this.creditInstrumentTransfer = creditInstrumentTransfer;
        this.creditInstrumentPayment = creditInstrumentPayment;
        this.debitInstrument = debitInstrument;
        this.typeCode = typeCode;
        this.instructedAmount = instructedAmount;
        this.paymentPurpose = paymentPurpose;
        this.socialSecurityData = socialSecurityData;
        this.processingInstruction = processingInstruction;
        this.currencyExchange = currencyExchange;
        this.schedule = schedule;
        this.notification = notification;
    }

    public CreditInstrumentTransferEnt getCreditInstrumentTransfer() {
        return creditInstrumentTransfer;
    }

    public CreditInstrumentPaymentEnt getCreditInstrumentPayment() {
        return creditInstrumentPayment;
    }

    public DebitInstrumentEnt getDebitInstrument() {
        return debitInstrument;
    }

    public TypeCodeENUM getTypeCode() {
        return typeCode;
    }

    public CurrencyAmountEnt getInstructedAmount() {
        return instructedAmount;
    }

    public String getPaymentPurpose() {
        return paymentPurpose;
    }

    public SocialSecurityDataEnt getSocialSecurityData() {
        return socialSecurityData;
    }

    public PaymentProcessingEnt getProcessingInstruction() {
        return processingInstruction;
    }

    public CurrencyExchangeEnt getCurrencyExchange() {
        return currencyExchange;
    }

    public ScheduleEnt getSchedule() {
        return schedule;
    }

    public NotificationEnt getNotification() {
        return notification;
    }

    public void setCreditInstrumentTransfer(CreditInstrumentTransferEnt creditInstrumentTransfer){
        this.creditInstrumentTransfer = creditInstrumentTransfer;
    }

    public void setCreditInstrumentPayment(CreditInstrumentPaymentEnt creditInstrumentPayment){
        this.creditInstrumentPayment = creditInstrumentPayment;
    }

    public void setDebitInstrument(DebitInstrumentEnt debitInstrument){
        this.debitInstrument = debitInstrument;
    }

    public void setTypeCode(TypeCodeENUM typeCode){
        this.typeCode = typeCode;
    }

    public void setInstructedAmount(CurrencyAmountEnt instructedAmount){
        this.instructedAmount = instructedAmount;
    }

    public void setPaymentPurpose(String paymentPurpose){
        this.paymentPurpose = paymentPurpose;
    }

    public void setSocialSecurityData(SocialSecurityDataEnt socialSecurityData){
        this.socialSecurityData = socialSecurityData;
    }

    public void setProcessingInstruction(PaymentProcessingEnt processingInstruction){
        this.processingInstruction = processingInstruction;
    }

    public void setCurrencyExchange(CurrencyExchangeEnt currencyExchange){
        this.currencyExchange = currencyExchange;
    }

    public void setSchedule(ScheduleEnt schedule){
        this.schedule = schedule;
    }

    public void setNotification(NotificationEnt notification){
        this.notification = notification;
    }

    @Override
    public String toString() {
        return "AssetTypeEnt{" +
            "creditInstrumentTransfer = " + creditInstrumentTransfer +
            "creditInstrumentPayment = " + creditInstrumentPayment +
            "debitInstrument = " + debitInstrument +
            "typeCode = " + typeCode +
            "instructedAmount = " + instructedAmount +
            "paymentPurpose = " + paymentPurpose +
            "socialSecurityData = " + socialSecurityData +
            "processingInstruction = " + processingInstruction +
            "currencyExchange = " + currencyExchange +
            "schedule = " + schedule +
            "notification = " + notification +
            '}';
    }
}



** WorkstepStatusENUM **

package com.bankinter.services.domain.entities;

import java.util.*;
public enum WorkstepStatusENUM {
    available, 
    cancelled, 
    completed, 
    in_progress, 
    in_recovery, 
    planned, 
    requires_recovery, 
    voided 
}

## Documentation for the Target Java Class:

${javaDocumentation} 

FINAL DETAILS:
* If you are working with enum classes you must only work with the possible values of the enum class. Do not create code, cases or logic for values that are not in the enum class.
* DO NOT create any new values for enum classes, use only the values that are explicit in the enum class to generate and adjust code.
* DO NOT generate anything else than the Java code for the Target Java Class.

## Target Java Class improved:

`,
        2000,
        "meta-llama/llama-3-2-90b-vision-instruct"
    );
    const generatedJavaCode = response.result.results[0].generated_text;
    const clines = generatedJavaCode.split('\n');
    const cleanedJavaCode = clines.slice(1, clines.length - 1).join('\n');
    await fs.writeFile(fullPath, cleanedJavaCode);
};
 