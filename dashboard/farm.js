// The farm-plan generator: one implementation the board and the page share.
//
// Every plan is derived from the protocol's own record (category, chains, TVL, age), never from a
// hand-written list of names. Each plan has seven steps: a wallet, the category's main action, a
// weekly action, a second chain or a second feature, a hold sized to the protocol's age, a points
// and quests check, and a safe-claim step with a farm log. Every step carries what it costs and
// how long it takes. A step is rendered as one string: the action, then " Cost: ... Time: ...".

(function () {
  'use strict';

  /** The gas token a chain settles in, for the chains the snapshot names most. */
  var GAS_TOKEN = {
    Ethereum: 'ETH',
    Solana: 'SOL',
    Binance: 'BNB',
    Base: 'ETH',
    Arbitrum: 'ETH',
    Polygon: 'POL',
    Avalanche: 'AVAX',
    Optimism: 'ETH',
    Tron: 'TRX',
    Bitcoin: 'BTC',
    'Hyperliquid L1': 'HYPE',
    Linea: 'ETH',
    Monad: 'MON',
    Sui: 'SUI',
    Aptos: 'APT',
    Sei: 'SEI',
    Berachain: 'BERA',
    Sonic: 'S',
    Ink: 'ETH',
    Unichain: 'ETH',
    Starknet: 'ETH',
    zkSync: 'ETH',
    Scroll: 'ETH',
    Blast: 'ETH',
    Mode: 'ETH',
    Fraxtal: 'ETH',
    Bittensor: 'TAO',
    Cardano: 'ADA',
    Cosmos: 'ATOM',
    Osmosis: 'OSMO',
    Near: 'NEAR',
    Fantom: 'FTM',
    Gnosis: 'xDAI',
    Celo: 'CELO',
    Kava: 'KAVA',
    Cronos: 'CRO',
    Moonbeam: 'GLMR',
    Harmony: 'ONE',
    Velas: 'VLX',
    Metis: 'METIS',
    Mantle: 'MNT',
    Plasma: 'XPL',
    Pharos: 'PHRS',
    Flare: 'FLR',
    Stellar: 'XLM',
    Robinhood: 'ETH',
    'Robinhood Chain': 'ETH',
  };

  /** The first chain a protocol names, or a neutral phrase. */
  function chainOf(p) {
    return p.chains && p.chains.length > 0 ? p.chains[0] : 'its main chain';
  }

  /** The gas token of a chain, or a neutral phrase when the snapshot names a chain not listed above. */
  function gasTokenFor(chain) {
    return GAS_TOKEN[chain] || 'the chain\u2019s native token';
  }

  /** How much capital one farm position needs, from the protocol's own TVL. */
  function capitalFor(p) {
    if (p.tvl_usd >= 5e9) return 250;
    if (p.tvl_usd >= 1e9) return 150;
    if (p.tvl_usd >= 1e8) return 100;
    return 50;
  }

  /** How long to hold, from the protocol's age: younger protocols get a longer qualifying window. */
  function holdDaysFor(age) {
    if (age === null || age === undefined) return 30;
    if (age < 180) return 60;
    if (age < 365) return 45;
    return 30;
  }

  /** The category's main action, in the words a farmer can follow. */
  function actionFor(p, capital, chain) {
    var c = (p.category || '').toLowerCase();
    var name = p.name;
    if (c.indexOf('lend') >= 0 || c.indexOf('cdp') >= 0 || c.indexOf('collateral') >= 0) {
      return 'Supply $' + capital + ' of USDC to ' + name + ' on ' + chain + ' and keep the position open.';
    }
    if (c.indexOf('dex') >= 0) {
      return 'Provide $' + capital + ' of liquidity to ' + name + '\u2019s main pool on ' + chain + ' and keep the position open.';
    }
    if (c.indexOf('leveraged farm') >= 0 || c.indexOf('farm') >= 0) {
      return 'Open a $' + capital + ' leveraged farm on ' + name + ' on ' + chain + ' at low leverage and keep it open.';
    }
    if (c.indexOf('yield aggregator') >= 0 || c.indexOf('yield') >= 0) {
      return 'Deposit $' + capital + ' of USDC into a ' + name + ' vault on ' + chain + ' and keep the shares.';
    }
    if (c.indexOf('risk curator') >= 0 || c.indexOf('allocator') >= 0 || c.indexOf('collateral market') >= 0) {
      return 'Deposit $' + capital + ' of USDC into a ' + name + ' curated vault on ' + chain + ' and keep the shares.';
    }
    if (c.indexOf('restak') >= 0 || c.indexOf('staking') >= 0) {
      return 'Stake $' + capital + ' of the chain\u2019s staking asset through ' + name + ' on ' + chain + ' and keep the receipt.';
    }
    if (c.indexOf('perpetual') >= 0 || c.indexOf('derivative') >= 0 || c.indexOf('options') >= 0) {
      return 'Deposit $' + capital + ' of USDC as margin on ' + name + ' on ' + chain + ' and open one small hedge.';
    }
    if (c.indexOf('prediction') >= 0) {
      return 'Fund $' + capital + ' on ' + name + ' on ' + chain + ' and place one market position.';
    }
    if (c.indexOf('basis') >= 0) {
      return 'Deposit $' + capital + ' of USDC into ' + name + '\u2019s basis strategy on ' + chain + ' and keep the position open.';
    }
    if (c.indexOf('rwa') >= 0) {
      return 'Mint $' + capital + ' of the yield-bearing asset ' + name + ' issues on ' + chain + ' and hold it.';
    }
    if (c.indexOf('stable') >= 0 || c.indexOf('algo') >= 0) {
      return 'Mint or deposit $' + capital + ' of the stable asset through ' + name + ' on ' + chain + ' and hold it.';
    }
    if (c.indexOf('launchpad') >= 0) {
      return 'Stake $' + capital + ' through ' + name + ' on ' + chain + ' to qualify for its next sale allocation.';
    }
    if (c.indexOf('insurance') >= 0) {
      return 'Buy $' + capital + ' of cover from ' + name + ' on ' + chain + ' and keep the policy.';
    }
    if (c.indexOf('payment') >= 0 || c.indexOf('card') >= 0) {
      return 'Route $' + capital + ' of payments through ' + name + ' on ' + chain + ' and keep the receipts.';
    }
    if (c.indexOf('privacy') >= 0) {
      return 'Make one $' + capital + ' private transfer through ' + name + ' on ' + chain + ' and keep the receipt.';
    }
    if (c.indexOf('chain') >= 0) {
      return 'Bridge $' + capital + ' of USDC onto ' + name + '\u2019s chain and use one native app there.';
    }
    if (c.indexOf('index') >= 0) {
      return 'Buy $' + capital + ' of the index ' + name + ' tracks on ' + chain + ' and hold it.';
    }
    if (c.indexOf('token locker') >= 0) {
      return 'Lock $' + capital + ' of tokens through ' + name + ' on ' + chain + ' for the shortest term it offers.';
    }
    if (c.indexOf('nft') >= 0) {
      return 'List or buy one item on ' + name + ' on ' + chain + ' with $' + capital + ' of funds.';
    }
    if (c.indexOf('governance') >= 0) {
      return 'Deposit $' + capital + ' through ' + name + ' on ' + chain + ' and vote in its next proposal.';
    }
    if (c.indexOf('ai agent') >= 0 || c.indexOf('decentralized ai') >= 0) {
      return 'Run one paid task worth $' + capital + ' through ' + name + ' on ' + chain + ' and keep the receipt.';
    }
    if (c.indexOf('synthetic') >= 0) {
      return 'Mint $' + capital + ' of the synthetic asset ' + name + ' issues on ' + chain + ' and hold it.';
    }
    if (c.indexOf('otc') >= 0) {
      return 'Place one $' + capital + ' order through ' + name + ' on ' + chain + ' and settle it.';
    }
    if (c.indexOf('bridge') >= 0) {
      return 'Bridge $' + capital + ' of USDC to ' + chain + ' through ' + name + ' and use the bridged funds in its app.';
    }
    return 'Deposit $' + capital + ' of USDC into ' + name + ' on ' + chain + ' and keep the position open.';
  }

  /** The weekly action that keeps the wallet active, by category. */
  function weeklyFor(p, chain) {
    var c = (p.category || '').toLowerCase();
    var name = p.name;
    if (c.indexOf('lend') >= 0 || c.indexOf('cdp') >= 0 || c.indexOf('collateral') >= 0) {
      return 'Borrow a small amount against the ' + name + ' supply on ' + chain + ' and repay it the same week.';
    }
    if (c.indexOf('dex') >= 0) {
      return 'Swap a small amount through ' + name + '\u2019s pool on ' + chain + ' and check the position\u2019s fees.';
    }
    if (c.indexOf('yield') >= 0 || c.indexOf('risk curator') >= 0 || c.indexOf('allocator') >= 0) {
      return 'Claim any yield the ' + name + ' vault on ' + chain + ' pays and re-deposit it into the same vault.';
    }
    if (c.indexOf('restak') >= 0 || c.indexOf('staking') >= 0) {
      return 'Check the staking rewards ' + name + ' pays on ' + chain + ' and re-stake them through the same protocol.';
    }
    if (c.indexOf('perpetual') >= 0 || c.indexOf('derivative') >= 0 || c.indexOf('options') >= 0) {
      return 'Open and close one small hedge on ' + name + ' on ' + chain + ', and keep the margin topped up.';
    }
    if (c.indexOf('prediction') >= 0) {
      return 'Place one small market position on ' + name + ' on ' + chain + ' and settle it before the week ends.';
    }
    if (c.indexOf('rwa') >= 0) {
      return 'Check the yield accrual on the ' + name + ' asset on ' + chain + ' and top the position up once.';
    }
    return 'Make one qualifying action on ' + name + ' each week, such as a deposit, a swap or a vote.';
  }

  /** A second feature of the same protocol, by category, for the fourth step. */
  function secondFeatureFor(p) {
    var c = (p.category || '').toLowerCase();
    var name = p.name;
    if (c.indexOf('dex') >= 0) {
      return 'Try a second feature of ' + name + ': a concentrated-liquidity range or a limit order in the same pool.';
    }
    if (c.indexOf('lend') >= 0 || c.indexOf('cdp') >= 0 || c.indexOf('collateral') >= 0) {
      return 'Borrow a small amount from ' + name + ', under a third of the supply, against the position and repay it.';
    }
    if (c.indexOf('yield') >= 0 || c.indexOf('risk curator') >= 0 || c.indexOf('allocator') >= 0) {
      return 'Try a second vault or strategy ' + name + ' lists beside the first one.';
    }
    if (c.indexOf('restak') >= 0 || c.indexOf('staking') >= 0) {
      return 'Try ' + name + '\u2019s unstaking flow with a tiny amount, so you know the delay before you need it.';
    }
    if (c.indexOf('rwa') >= 0) {
      return 'Read ' + name + '\u2019s redemption terms and test a small redemption.';
    }
    return 'Use a second feature of ' + name + ' that the app lists beside the main one.';
  }

  /**
   * A protocol's farm plan: seven steps, each an action with a cost and a time. The plan is derived
   * from the protocol's own record (category, chains, TVL, age), never from a hand-written list of names.
   */
  function farmSteps(p, age) {
    var chain = chainOf(p);
    var gas = gasTokenFor(chain);
    var capital = capitalFor(p);
    var hold = holdDaysFor(age);
    var secondChain = p.chains && p.chains.length > 1 ? p.chains[1] : null;
    var ageText =
      age === null || age === undefined
        ? 'whose listing date is not on record'
        : 'that has run ' + age + ' days with no token on record';
    var steps = [
      {
        text: 'Use a fresh wallet for ' + p.name + ' that holds only the funds you plan to farm, fund it with a little ' + gas + ' on ' + chain + ' for gas, and keep its seed phrase offline.',
        cost: 'about $1 of gas on ' + chain,
        time: '10 minutes',
      },
      {
        text: actionFor(p, capital, chain),
        cost: '$' + capital + ' of capital and about $' + (capital >= 150 ? 8 : 4) + ' of gas',
        time: '15 minutes to set up',
      },
      {
        text: weeklyFor(p, chain),
        cost: 'about $2 of gas a week',
        time: '10 minutes a week',
      },
    ];
    if (secondChain) {
      steps.push({
        text: 'Repeat the same position on ' + secondChain + ' with half the capital, so the wallet is active on two of ' + p.name + '\u2019s chains.',
        cost: '$' + Math.floor(capital / 2) + ' of capital and about $4 of gas',
        time: '15 minutes',
      });
    } else {
      steps.push({
        text: secondFeatureFor(p),
        cost: 'about $2 of gas',
        time: '10 minutes',
      });
    }
    steps.push(
      {
        text: 'Hold the position for at least ' + hold + ' days so the activity is counted in more than one snapshot; ' + p.name + ' is a protocol ' + ageText + '.',
        cost: 'the $' + capital + ' stays in the position',
        time: hold + ' days',
      },
      {
        text: 'Check whether ' + p.name + ' runs a points program, quests or a community role on its own site, and finish the tasks it lists; never pay anyone for a role or an allowlist spot.',
        cost: 'nothing but the tasks themselves',
        time: '20 minutes',
      },
      {
        text: 'Before you withdraw from ' + p.name + ' on ' + chain + ', claim only from a link the protocol itself publishes, and write the wallet, the dates and every transaction in a farm log so you can repeat the position or unwind it.',
        cost: 'no fee to check, and never pay to claim',
        time: '10 minutes',
      },
    );
    return steps;
  }

  /** A step as one string: its action, then its cost and time, within the gate's 20..600 characters. */
  function stepText(step) {
    var s = step.text + ' Cost: ' + step.cost + '. Time: ' + step.time + '.';
    if (s.length > 600) s = s.slice(0, 596) + '...';
    if (s.length < 20) s = s + ' Hold the position and check the protocol\u2019s own page.';
    return s;
  }

  var api = {
    farmSteps: farmSteps,
    stepText: stepText,
    capitalFor: capitalFor,
    holdDaysFor: holdDaysFor,
    gasTokenFor: gasTokenFor,
    chainOf: chainOf,
    actionFor: actionFor,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.RadarFarm = api;
  if (typeof globalThis !== 'undefined') globalThis.RadarFarm = api;
})();
