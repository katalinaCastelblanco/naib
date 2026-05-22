
import { getPatternConfiguration } from '../reference/patternConfigurations.mjs'

function adaptV1(_model) {

    const _pattern = getPatternConfiguration(_model.pattern)

    _model.shortCode = 'xxx'
    for (const _bq of _model.controlRecord.behaviorQualifiers) {
        _bq.actions = []
    }
    const _actions = []
    _model.controlRecord.actions.forEach(_action => {
        if (_pattern.actionTerms[_action]) {
            if (_pattern.actionTerms[_action].service) {
                        const _actionTerm = {
                            name: _action,
                            documentation: _action + ' operation'
                        }
                        _actions.push(_actionTerm)

            }
        }
    })
    _model.controlRecord.actions = _actions

    _model.configurations = {
        entities: _model.configurations
    }
    _model.version = 2
    return _model
}
export { adaptV1 }

