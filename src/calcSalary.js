const vscode = require('vscode');

class CalcSalary {
    constructor() {
        this.now = new Date();
        this.isRunnning = false;
    }

    run() {
        if (this.isRunnning) return;
        this.getMonthInfo();
        this.calcCd();
        this.createStatusBar();
        this.timer = setInterval(() => {
            this.updateSec();
        }, 1000);
        this.updateSec();
        this.isRunnning = true;
    }

    stop() {
        if (!this.isRunnning) return;
        if (this.timer) {
            clearInterval(this.timer);
            this.timer = undefined;
        }
        this.statusBarItem.hide();
        this.isRunnning = false;
    }

    getMonthInfo() {
        this.year = this.now.getFullYear();
        this.curMonth = this.now.getMonth();
        this.curMonthInfo = {
            year: this.year,
            month: this.curMonth,
            monthShow: this.curMonth + 1,
            nowDate: this.now.getDate(),
            nowDay: this.now.getDay(),
            nowDateTS: this.now.getTime(),
            firstDate: 1,
            firstDateTS: new Date(this.year, this.curMonth, 1).getTime(),
            lastDate: new Date(this.year, this.curMonth + 1, 0).getDate(),
            lastDateTS: new Date(this.year, this.curMonth + 1, 0).getTime(),
        };
    }
    calcCd() {
        const passDate = this.curMonthInfo.nowDate;
        const remainDate = this.curMonthInfo.lastDate - this.curMonthInfo.nowDate;
        const passTS = this.curMonthInfo.nowDateTS - this.curMonthInfo.firstDateTS;
        const remainTS = this.curMonthInfo.lastDateTS - this.curMonthInfo.nowDateTS;
        const totalTS = this.curMonthInfo.lastDateTS - this.curMonthInfo.firstDateTS;
        // console.log(passDate, remainDate, passTS, remainTS, totalTS);
        this.cd = {
            passDate,
            remainDate,
            passTS,
            remainTS,
            totalTS,
        };
    }

    async calcSalary() {
        await this.getConfig();
        let secEarn = this.config.salary / (this.cd.totalTS / 1000);
        let hasEarn = (secEarn * (this.cd.passTS / 1000)).toFixed(3);
        // console.log(secEarn, hasEarn);
        return hasEarn;
    }

    async getConfig() {
        let settingConfig = vscode.workspace.getConfiguration('test-ext');
        let salary = Math.max(settingConfig.get('salary', 10000), 1);
        let fakePos = Math.max(settingConfig.get('fakePos', 0), 0);
        let fakeNum = Math.max(settingConfig.get('fakeNum', 0), 0);
        // console.log(salary, fakePos, fakeNum);
        this.config = { salary, fakePos, fakeNum };
    }

    async updateSec() {
        this.now = new Date();
        this.getMonthInfo();
        this.calcCd();
        let hasEarn = await this.calcSalary();
        this.showSalary(
            this.insertFakeNum(hasEarn, this.config.fakePos, this.config.fakeNum)
        );
    }

    createStatusBar() {
        this.statusBarItem = vscode.window.createStatusBarItem(
            vscode.StatusBarAlignment.Right,
            100
        );
        this.statusBarItem.command = 'test-ext.settings';
        this.statusBarItem.tooltip = 'click to open setting page';
    }

    showSalary(hasEarn) {
        this.statusBarItem.text = `earn: ${hasEarn}`;
        this.statusBarItem.show();
    }

    insertFakeNum(hasEarn, fakePos, fakeNum) {
        if (fakeNum <= 0) return hasEarn;
        if (fakePos > hasEarn.length || fakePos < 0) fakePos = hasEarn.length;
        // 分割整数部分和小数部分
        const [integerPart, decimalPart] = hasEarn.toString().split('.');

        // 处理整数部分为空的情况（如 ".123"）
        const validInteger = integerPart || '';
        // 处理小数部分为空的情况（如 "123."）
        // 确保插入位置在合理范围内
        const insertIndex = Math.min(Math.max(0, fakePos), validInteger.length);

        // 生成指定数量的随机数字（0-9）
        let randomDigits = '';
        for (let i = 0; i < fakeNum; i++) {
            randomDigits += Math.floor(Math.random() * 10);
        }

        // 在指定位置插入随机数字
        const newInteger =
            validInteger.slice(0, insertIndex) +
            randomDigits +
            validInteger.slice(insertIndex);

        // 重新组合整数和小数部分
        return decimalPart !== null ? `${newInteger}.${decimalPart}` : newInteger;
    }
}

module.exports = { CalcSalary };
