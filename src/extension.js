const vscode = require('vscode');
const { CalcSalary } = require('./calcSalary');
let calcSalaryInst = new CalcSalary();

function activate(context) {
    console.log('Congratulations, your extension "test-ext" is now active!');

    try {
        // 命令一：激活插件
        const startCmd = vscode.commands.registerCommand('test-ext.start-ext', () => {
            calcSalaryInst.run();
            vscode.window.showInformationMessage('it runs successfully!');
        });
        // 命令二：停止插件
        const stopCmd = vscode.commands.registerCommand('test-ext.stop-ext', () => {
            calcSalaryInst?.stop();
            vscode.window.showInformationMessage('it stops successfully!');
        });
        // 命令三：设置
        const setCmd = vscode.commands.registerCommand('test-ext.settings', () => {
            vscode.commands.executeCommand('workbench.action.openSettings', 'test-ext');
        });

        context.subscriptions.push(startCmd, stopCmd, setCmd);
        calcSalaryInst?.run();
    } catch (error) {
        console.error(error);
        calcSalaryInst?.stop();
    }
}

function deactivate() {
    console.log('test-ext is now deactivated');
    calcSalaryInst?.stop();
}

module.exports = {
    activate,
    deactivate,
};
